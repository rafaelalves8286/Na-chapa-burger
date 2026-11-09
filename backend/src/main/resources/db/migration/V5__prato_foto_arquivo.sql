-- V5 · Permite guardar a imagem do prato como arquivo (enviado pelo painel).
-- A imagem é reduzida no navegador e salva como data URL (base64), então precisa de uma coluna grande.
-- Continua aceitando link externo (http...) no mesmo campo.
ALTER TABLE prato MODIFY foto_url LONGTEXT NULL;
