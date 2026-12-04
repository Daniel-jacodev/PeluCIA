<#ftl output_format="HTML">
<#assign invalidCredentials = messagesPerField.existsError("username", "password")>
<#assign frontendUrl = properties.frontendUrl!"http://localhost:5173">
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>PeluCIA - Login</title>
  <link rel="icon" href="${url.resourcesPath}/img/logo-ii.png">
  <link rel="stylesheet" href="${url.resourcesPath}/css/global.css">
  <link rel="stylesheet" href="${url.resourcesPath}/css/voluntariado.css">
  <link rel="stylesheet" href="${url.resourcesPath}/css/responsivo.css">
  <link rel="stylesheet" href="${url.resourcesPath}/css/login.css">
</head>
<body>
  <main class="login-page">
    <div class="login-wrapper">
      <div class="login-topo">
        <img src="${url.resourcesPath}/img/logo-ii.png" alt="Logo PeluCIA">
        <h1>PeluCIA</h1>
        <p class="login-subtitulo">Área restrita a administradores e voluntários</p>
      </div>
      <section class="login-card" aria-labelledby="loginTitulo">
        <h2 class="login-card-titulo" id="loginTitulo">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          Entrar
        </h2>
        <p class="login-card-descricao">Acesse com suas credenciais de administrador ou voluntário</p>

        <#if realm.password>
          <form class="login-form" id="kc-form-login" method="post" action="${url.loginAction}">
            <#if !usernameHidden??>
              <label for="username">E-mail</label>
              <input type="text" inputmode="email" id="username" name="username" placeholder="seu@email.com"
                     value="${(login.username!'')}" autocomplete="username" required autofocus
                     <#if invalidCredentials>aria-invalid="true" aria-describedby="loginErro"</#if>>
            </#if>
            <label for="password">Senha</label>
            <input type="password" id="password" name="password" placeholder="••••••••" autocomplete="current-password" required
                   <#if usernameHidden??>autofocus</#if>
                   <#if invalidCredentials>aria-invalid="true" aria-describedby="loginErro"</#if>>

            <div class="login-opcoes">
              <#if realm.rememberMe && !usernameHidden??>
                <label class="login-lembrar">
                  <input type="checkbox" id="rememberMe" name="rememberMe" <#if login.rememberMe??>checked</#if>>
                  Lembrar de mim
                </label>
              </#if>
              <#if realm.resetPasswordAllowed>
                <a class="login-esqueci" href="${url.loginResetCredentialsUrl}">Esqueci a senha</a>
              </#if>
            </div>

            <input type="hidden" name="credentialId" value="${(auth.selectedCredential!'')}">
            <button type="submit" class="btn-submit" id="kc-login">Entrar</button>
            <#if invalidCredentials>
              <p class="admin-feedback login-feedback erro" id="loginErro" role="alert">${messagesPerField.getFirstError("username", "password")}</p>
            <#elseif message?has_content>
              <p class="admin-feedback login-feedback <#if message.type == "error">erro</#if>" role="status">${message.summary}</p>
            </#if>
          </form>
        </#if>
        <a class="login-voltar" href="${frontendUrl}/login">← Voltar</a>
      </section>
    </div>
  </main>
</body>
</html>
