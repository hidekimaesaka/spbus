# spbus para Android

O APK foi solicitado para instalação direta no celular do avô do responsável pelo produto, para a etapa de validação de usabilidade ([issue #45](https://github.com/hidekimaesaka/spbus/issues/45)). O aplicativo nativo simples usa WebView restrita à origem HTTPS https://spbus-hidekimsk.azurewebsites.net/ do piloto Azure F1; dados e apresentação continuam na aplicação web.

Android 7.0 (API 24) ou superior, com Android System WebView atualizado. O app solicita INTERNET e localização aproximada/precisa apenas quando o usuário aciona a solicitação na página. Nenhuma chave SPTrans é incluída no APK. LocalStorage fica no navegador embutido; não existe ponte JavaScript para recursos nativos. Conexões HTTP e origens externas são bloqueadas.

## Build e assinatura

Em Linux com Docker e OpenSSL, execute a partir do repositório:

```bash
android/build-apk.sh
```

O script usa Gradle 8.11.1/JDK 17, SDK 36 e AGP 8.10.1. O pacote instalado é br.com.spbus, versão 0.1.1 (versionCode 2). O APK assinado para teste direto fica em android/output/spbus.apk, acompanhado de SHA-256. A assinatura local fica em ~/.local/share/spbus/signing, com senha e chave privadas fora do Git. Preserve a chave para futuras atualizações do mesmo aplicativo. O script também gera android/output/spbus.aab, assinado com a mesma chave, e verifica a assinatura do AAB e o alinhamento do APK.

## Instalação no telefone

1. [Baixe spbus.apk](https://github.com/hidekimaesaka/spbus/releases/download/v0.1.0-pilot/spbus.apk) na [release v0.1.0-pilot](https://github.com/hidekimaesaka/spbus/releases/tag/v0.1.0-pilot) ou transfira o arquivo local ao celular.
2. Abra o arquivo no Android e permita instalação a partir do aplicativo usado para abrir o APK, quando solicitado.
3. Abra spbus e pesquise a linha. Para ativar o ponto próximo, escolha a ação de localização e permita durante o uso. A permissão pode ser negada e a consulta continua funcional.
4. Execute o roteiro de [validação com o usuário](../docs/testing/validation-mvp.md) e registre resultados na issue #39. Verifique também a experiência com TalkBack, a permissão negada e o estado de falha de rede.

O APK é destinado à validação do MVP e requer internet. O App Service F1 é um ambiente de piloto com limites de franquia e pode adormecer. A distribuição por teste interno da Play Store foi autorizada na issue #49 para viabilizar a validação com o participante. A produção pública continua condicionada às issues #39 e #42.

Referência: [Android WebView e geolocalização](https://developer.android.com/develop/ui/views/layout/webapps/managing-webview).
