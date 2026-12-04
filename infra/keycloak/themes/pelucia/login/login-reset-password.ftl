<#import "template.ftl" as layout>
<@layout.registrationLayout displayInfo=false displayMessage=!messagesPerField.existsError('username'); section>
    <#if section = "header">
        ${msg("emailForgotTitle")}
    <#elseif section = "form">
        <link rel="stylesheet" href="${url.resourcesPath}/css/global.css">
        <link rel="stylesheet" href="${url.resourcesPath}/css/voluntariado.css">
        <link rel="stylesheet" href="${url.resourcesPath}/css/responsivo.css">
        <link rel="stylesheet" href="${url.resourcesPath}/css/login.css">
        <link rel="stylesheet" href="${url.resourcesPath}/css/update-password.css">
        <div class="login-page password-update-page">
            <div class="login-wrapper password-update-wrapper">
                <div class="login-topo password-update-brand">
                    <img src="${url.resourcesPath}/img/logo-ii.png" alt="PeluCIA">
                    <h1>PeluCIA</h1>
                    <p class="login-subtitulo">Recuperação de acesso</p>
                </div>
                <section class="login-card password-update-card" aria-labelledby="passwordResetHeading">
                    <div class="password-update-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="3" y="5" width="18" height="14" rx="2"></rect>
                            <path d="m3 7 9 6 9-6"></path>
                        </svg>
                    </div>
                    <h2 class="password-update-title" id="passwordResetHeading">Recupere sua senha</h2>
                    <p class="password-update-description">Informe o e-mail da sua conta. Enviaremos um link para você criar uma nova senha.</p>

                    <form id="kc-reset-password-form" class="password-update-form" action="${url.loginAction}" method="post">
                        <div class="password-update-field">
                            <label for="username">${msg("email")}</label>
                            <div class="password-update-input-wrap">
                                <input type="email" id="username" name="username" autocomplete="username" autofocus
                                       value="${(auth.attemptedUsername!'')}"
                                       aria-invalid="<#if messagesPerField.existsError('username')>true</#if>"
                                       <#if messagesPerField.existsError('username')>aria-describedby="input-error-username"</#if>
                                       required>
                            </div>
                            <#if messagesPerField.existsError('username')>
                                <span id="input-error-username" class="password-update-error" aria-live="polite">
                                    ${kcSanitize(messagesPerField.get('username'))?no_esc}
                                </span>
                            </#if>
                        </div>
                        <div class="password-update-actions">
                            <button id="password-reset-submit" class="btn-submit" type="submit">${msg("doSubmit")}</button>
                            <a class="password-update-cancel" href="${url.loginUrl}">${msg("backToLogin")}</a>
                        </div>
                    </form>
                </section>
            </div>
        </div>
    </#if>
</@layout.registrationLayout>
