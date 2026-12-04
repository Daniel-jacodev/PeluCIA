<#import "template.ftl" as layout>
<#import "password-commons.ftl" as passwordCommons>
<@layout.registrationLayout displayMessage=!messagesPerField.existsError('password','password-confirm'); section>
    <#if section = "header">
        ${msg("updatePasswordTitle")}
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
                    <p class="login-subtitulo">Proteja sua conta</p>
                </div>
                <section class="login-card password-update-card" aria-labelledby="passwordUpdateHeading">
                    <div class="password-update-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="4" y="10" width="16" height="11" rx="2"></rect>
                            <path d="M8 10V7a4 4 0 1 1 8 0v3"></path>
                            <path d="M12 14v3"></path>
                        </svg>
                    </div>
                    <h2 class="password-update-title" id="passwordUpdateHeading">Crie sua nova senha</h2>
                    <p class="password-update-description">Escolha uma senha segura para continuar no PeluCIA.</p>

                    <form id="kc-passwd-update-form" class="password-update-form" onsubmit="login.disabled = true; return true;" action="${url.loginAction}" method="post">
                        <div class="password-update-field">
                            <label for="password-new">${msg("passwordNew")}</label>
                            <div class="password-update-input-wrap" dir="ltr">
                                <input type="password" id="password-new" name="password-new" autocomplete="new-password" autofocus
                                       aria-invalid="<#if messagesPerField.existsError('password','password-confirm')>true</#if>"
                                       <#if messagesPerField.existsError('password')>aria-describedby="input-error-password"</#if>>
                                <button class="password-update-visibility" type="button" aria-label="${msg('showPassword')}"
                                        aria-controls="password-new" data-password-toggle
                                        data-icon-show="${properties.kcFormPasswordVisibilityIconShow!}"
                                        data-icon-hide="${properties.kcFormPasswordVisibilityIconHide!}"
                                        data-label-show="${msg('showPassword')}" data-label-hide="${msg('hidePassword')}">
                                    <i class="${properties.kcFormPasswordVisibilityIconShow!}" aria-hidden="true"></i>
                                </button>
                            </div>
                            <#if messagesPerField.existsError('password')>
                                <span id="input-error-password" class="password-update-error" aria-live="polite">
                                    ${kcSanitize(messagesPerField.get('password'))?no_esc}
                                </span>
                            </#if>
                        </div>

                        <div class="password-update-field">
                            <label for="password-confirm">${msg("passwordConfirm")}</label>
                            <div class="password-update-input-wrap" dir="ltr">
                                <input type="password" id="password-confirm" name="password-confirm" autocomplete="new-password"
                                       aria-invalid="<#if messagesPerField.existsError('password-confirm')>true</#if>"
                                       <#if messagesPerField.existsError('password-confirm')>aria-describedby="input-error-password-confirm"</#if>>
                                <button class="password-update-visibility" type="button" aria-label="${msg('showPassword')}"
                                        aria-controls="password-confirm" data-password-toggle
                                        data-icon-show="${properties.kcFormPasswordVisibilityIconShow!}"
                                        data-icon-hide="${properties.kcFormPasswordVisibilityIconHide!}"
                                        data-label-show="${msg('showPassword')}" data-label-hide="${msg('hidePassword')}">
                                    <i class="${properties.kcFormPasswordVisibilityIconShow!}" aria-hidden="true"></i>
                                </button>
                            </div>
                            <#if messagesPerField.existsError('password-confirm')>
                                <span id="input-error-password-confirm" class="password-update-error" aria-live="polite">
                                    ${kcSanitize(messagesPerField.get('password-confirm'))?no_esc}
                                </span>
                            </#if>
                        </div>

                        <div class="password-update-session">
                            <@passwordCommons.logoutOtherSessions/>
                        </div>

                        <div class="password-update-actions">
                            <#if isAppInitiatedAction??>
                                <button id="password-update-submit" class="btn-submit" type="submit" name="login">${msg("doSubmit")}</button>
                                <button class="password-update-cancel" type="submit" name="cancel-aia" value="true">${msg("doCancel")}</button>
                            <#else>
                                <button id="password-update-submit" class="btn-submit" type="submit" name="login">${msg("doSubmit")}</button>
                            </#if>
                        </div>
                    </form>
                </section>
            </div>
        </div>
        <script type="module" src="${url.resourcesPath}/js/passwordVisibility.js"></script>
    </#if>
</@layout.registrationLayout>
