import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:webview_flutter/webview_flutter.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setSystemUIOverlayStyle(const SystemUiOverlayStyle(
    statusBarColor: Color(0xFF090B1A),
    systemNavigationBarColor: Color(0xFF090B1A),
    statusBarIconBrightness: Brightness.light,
    systemNavigationBarIconBrightness: Brightness.light,
  ));
  runApp(const EoUserPlayApp());
}

class EoUserPlayApp extends StatefulWidget {
  const EoUserPlayApp({super.key});
  @override
  State<EoUserPlayApp> createState() => _EoUserPlayAppState();
}

class _EoUserPlayAppState extends State<EoUserPlayApp> {
  static const _amongUs = MethodChannel('com.eouser.eouserplay/amongus');
  late final WebViewController _web;
  bool _pageLoaded = false;

  @override
  void initState() {
    super.initState();
    _web = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(const Color(0xFF090B1A))
      ..addJavaScriptChannel('EoUserAndroid',
          onMessageReceived: (message) => _handleNativeMessage(message.message))
      ..setNavigationDelegate(NavigationDelegate(onPageFinished: (_) {
        if (mounted) setState(() => _pageLoaded = true);
      }))
      ..loadFlutterAsset('assets/web/index.html');
  }

  Future<void> _callback(String js) async {
    try { await _web.runJavaScript(js); } on PlatformException { }
  }

  Future<void> _handleNativeMessage(String message) async {
    if (message == 'requestNotificationPermission') {
      final status = await Permission.notification.request();
      await _callback('window.onNotificationPermissionResult && window.onNotificationPermissionResult(${status.isGranted});');
      return;
    }
    if (message != 'launchAmongUs') return;
    try {
      final info = await _amongUs.invokeMapMethod<String, dynamic>('inspect');
      if (info?['installed'] != true) {
        await _callback("window.onAmongUsLaunchResult && window.onAmongUsLaunchResult(false, 'Among Us não está instalado neste aparelho.');");
        return;
      }
      await _amongUs.invokeMethod<bool>('launchBootstrap', <String, Object>{
        'selectedMods': <String>[], 'importedDlls': <String>[],
      });
      await _callback("window.onAmongUsLaunchResult && window.onAmongUsLaunchResult(true, 'Bootstrap iniciado. Isso ainda não conecta a uma sala.');");
    } on PlatformException catch (error) {
      final safe = (error.message ?? 'Falha ao iniciar o jogo.')
          .replaceAll(r'\', r'\\').replaceAll("'", r"\'");
      await _callback("window.onAmongUsLaunchResult && window.onAmongUsLaunchResult(false, '$safe');");
    } catch (_) {
      await _callback("window.onAmongUsLaunchResult && window.onAmongUsLaunchResult(false, 'Falha ao iniciar o Among Us.');");
    }
  }

  @override
  Widget build(BuildContext context) => MaterialApp(
    debugShowCheckedModeBanner: false,
    title: 'EoUserPlay',
    theme: ThemeData.dark(useMaterial3: true),
    home: Scaffold(
      backgroundColor: const Color(0xFF090B1A),
      body: Stack(fit: StackFit.expand, children: [
        WebViewWidget(controller: _web),
        if (!_pageLoaded) const ColoredBox(
          color: Color(0xFF090B1A),
          child: Center(child: CircularProgressIndicator(color: Colors.white)),
        ),
      ]),
    ),
  );
}
