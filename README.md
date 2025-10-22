# Bruno Star - Jogo de Nave Espacial

## Como converter o jogo para APK

Para converter este jogo PWA em um arquivo APK para Android, siga estas instruções:

### Pré-requisitos

1. Instale o Node.js (https://nodejs.org/)
2. Instale o Android Studio (https://developer.android.com/studio)
3. Configure as variáveis de ambiente ANDROID_HOME e JAVA_HOME

### Passos para gerar o APK

1. Instale o Bubblewrap CLI globalmente:
   ```
   npm install -g @bubblewrap/cli
   ```

2. Inicialize o projeto TWA na pasta do jogo:
   ```
   bubblewrap init --manifest=https://seu-site-hospedado.com/manifest.json
   ```
   (Substitua a URL pelo local onde seu jogo está hospedado)

3. Construa o APK:
   ```
   bubblewrap build
   ```

4. O APK será gerado na pasta `./app/build/outputs/apk/release/app-release-signed.apk`

### Método alternativo: Usar o PWA2APK

Se preferir uma solução mais simples, você pode usar o serviço online PWA2APK:

1. Hospede seu jogo em um servidor web (GitHub Pages, Netlify, etc.)
2. Acesse https://pwa2apk.com/
3. Insira a URL do seu jogo hospedado
4. Siga as instruções para gerar e baixar o APK

### Observações importantes

- O jogo deve estar hospedado em um servidor HTTPS para funcionar corretamente como PWA e para gerar o APK
- Certifique-se de que o arquivo manifest.json está configurado corretamente
- O ícone do aplicativo deve ter pelo menos 512x512 pixels para melhor qualidade

Para mais informações, consulte a documentação oficial do Bubblewrap: https://github.com/GoogleChromeLabs/bubblewrap