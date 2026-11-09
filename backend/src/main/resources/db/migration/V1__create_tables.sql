-- =====================================================================
-- V1 · Estrutura do banco (MySQL 8) · Na Chapa Burger / Comanda Digital
-- snake_case em tabelas e colunas (SRS 2.3). Exclusão sempre lógica: coluna status (RN06).
-- =====================================================================

CREATE TABLE usuario (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    nome        VARCHAR(120) NOT NULL,
    email       VARCHAR(160) NOT NULL,
    senha_hash  VARCHAR(100) NOT NULL,
    perfil      VARCHAR(20)  NOT NULL,           -- ADMIN | GERENTE | COZINHEIRO | CLIENTE
    telefone    VARCHAR(20),
    endereco    VARCHAR(300),
    status      VARCHAR(10)  NOT NULL DEFAULT 'ATIVO',  -- ATIVO | INATIVO
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uk_usuario_email UNIQUE (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE categoria (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    nome        VARCHAR(80)  NOT NULL,
    descricao   VARCHAR(255),
    ordem       INT          NOT NULL DEFAULT 0,
    status      VARCHAR(10)  NOT NULL DEFAULT 'ATIVO',
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE prato (
    id                BIGINT        NOT NULL AUTO_INCREMENT,
    categoria_id      BIGINT        NOT NULL,
    nome              VARCHAR(120)  NOT NULL,
    descricao         VARCHAR(600),
    foto_url          VARCHAR(500),
    preco_venda       DECIMAL(10,2) NOT NULL,
    tempo_preparo_min INT           NOT NULL DEFAULT 15,
    status            VARCHAR(10)   NOT NULL DEFAULT 'INATIVO',  -- ATIVO | INATIVO | PAUSADO
    created_at        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_prato_categoria FOREIGN KEY (categoria_id) REFERENCES categoria (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE ingrediente (
    id             BIGINT         NOT NULL AUTO_INCREMENT,
    nome           VARCHAR(120)   NOT NULL,
    sku            VARCHAR(40)    NOT NULL,
    unidade_padrao VARCHAR(5)     NOT NULL,                -- G | ML | UN | KG | L
    estoque_minimo DECIMAL(12,3)  NOT NULL DEFAULT 0,
    custo_unitario DECIMAL(10,4)  NOT NULL DEFAULT 0,
    status         VARCHAR(10)    NOT NULL DEFAULT 'ATIVO',
    created_at     DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uk_ingrediente_sku UNIQUE (sku)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE ficha_tecnica (
    id           BIGINT   NOT NULL AUTO_INCREMENT,
    prato_id     BIGINT   NOT NULL,
    rendimento   INT      NOT NULL DEFAULT 1,
    modo_preparo TEXT,
    created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uk_ficha_prato UNIQUE (prato_id),
    CONSTRAINT fk_ficha_prato FOREIGN KEY (prato_id) REFERENCES prato (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE ficha_tecnica_item (
    id               BIGINT        NOT NULL AUTO_INCREMENT,
    ficha_tecnica_id BIGINT        NOT NULL,
    ingrediente_id   BIGINT        NOT NULL,
    quantidade       DECIMAL(12,3) NOT NULL,
    unidade          VARCHAR(5)    NOT NULL,               -- G | ML | UN
    fator_correcao   DECIMAL(5,2)  NOT NULL DEFAULT 1.00,  -- RN08: nunca menor que 1.0
    PRIMARY KEY (id),
    CONSTRAINT fk_fti_ficha       FOREIGN KEY (ficha_tecnica_id) REFERENCES ficha_tecnica (id),
    CONSTRAINT fk_fti_ingrediente FOREIGN KEY (ingrediente_id)   REFERENCES ingrediente (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE fornecedor (
    id                  BIGINT       NOT NULL AUTO_INCREMENT,
    razao_social        VARCHAR(160) NOT NULL,
    cnpj                VARCHAR(18)  NOT NULL,
    telefone            VARCHAR(20),
    email               VARCHAR(160),
    categorias_produtos VARCHAR(255),
    status              VARCHAR(10)  NOT NULL DEFAULT 'ATIVO',
    created_at          DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uk_fornecedor_cnpj UNIQUE (cnpj)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE fornecedor_produto (
    id             BIGINT        NOT NULL AUTO_INCREMENT,
    fornecedor_id  BIGINT        NOT NULL,
    ingrediente_id BIGINT        NOT NULL,
    preco          DECIMAL(10,4) NOT NULL,
    unidade_venda  VARCHAR(5)    NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_forn_prod UNIQUE (fornecedor_id, ingrediente_id),
    CONSTRAINT fk_fp_fornecedor  FOREIGN KEY (fornecedor_id)  REFERENCES fornecedor (id),
    CONSTRAINT fk_fp_ingrediente FOREIGN KEY (ingrediente_id) REFERENCES ingrediente (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE pedido_compra (
    id            BIGINT        NOT NULL AUTO_INCREMENT,
    fornecedor_id BIGINT        NOT NULL,
    status        VARCHAR(12)   NOT NULL DEFAULT 'RASCUNHO',  -- RASCUNHO | ENVIADO | RECEBIDO | CANCELADO
    valor_total   DECIMAL(12,2) NOT NULL DEFAULT 0,
    usuario_id    BIGINT        NOT NULL,
    created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_pc_fornecedor FOREIGN KEY (fornecedor_id) REFERENCES fornecedor (id),
    CONSTRAINT fk_pc_usuario    FOREIGN KEY (usuario_id)    REFERENCES usuario (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE pedido_compra_item (
    id               BIGINT        NOT NULL AUTO_INCREMENT,
    pedido_compra_id BIGINT        NOT NULL,
    ingrediente_id   BIGINT        NOT NULL,
    quantidade       DECIMAL(12,3) NOT NULL,
    preco_unitario   DECIMAL(10,4) NOT NULL,
    subtotal         DECIMAL(12,2) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_pci_pedido      FOREIGN KEY (pedido_compra_id) REFERENCES pedido_compra (id),
    CONSTRAINT fk_pci_ingrediente FOREIGN KEY (ingrediente_id)   REFERENCES ingrediente (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE pedido (
    id                  BIGINT        NOT NULL AUTO_INCREMENT,
    cliente_id          BIGINT        NOT NULL,
    status              VARCHAR(14)   NOT NULL DEFAULT 'RECEBIDO',
    -- RECEBIDO | CONFIRMADO | EM_PREPARO | PRONTO | SAIU_ENTREGA | FINALIZADO | CANCELADO
    valor_total         DECIMAL(10,2) NOT NULL,
    endereco_entrega    VARCHAR(300)  NOT NULL,
    observacoes         VARCHAR(300),
    motivo_cancelamento VARCHAR(300),
    created_at          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_pedido_cliente FOREIGN KEY (cliente_id) REFERENCES usuario (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE INDEX idx_pedido_status_data ON pedido (status, created_at);
CREATE INDEX idx_pedido_cliente     ON pedido (cliente_id, created_at);

CREATE TABLE pedido_item (
    id             BIGINT        NOT NULL AUTO_INCREMENT,
    pedido_id      BIGINT        NOT NULL,
    prato_id       BIGINT        NOT NULL,
    quantidade     INT           NOT NULL,
    preco_unitario DECIMAL(10,2) NOT NULL,
    observacoes    VARCHAR(200),
    PRIMARY KEY (id),
    CONSTRAINT fk_pi_pedido FOREIGN KEY (pedido_id) REFERENCES pedido (id),
    CONSTRAINT fk_pi_prato  FOREIGN KEY (prato_id)  REFERENCES prato (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE estoque_movimentacao (
    id               BIGINT        NOT NULL AUTO_INCREMENT,
    ingrediente_id   BIGINT        NOT NULL,
    tipo             VARCHAR(10)   NOT NULL,   -- ENTRADA | SAIDA | ESTORNO
    quantidade       DECIMAL(12,3) NOT NULL,
    motivo           VARCHAR(20)   NOT NULL,   -- COMPRA | VENDA | DESPERDICIO | VENCIMENTO | AJUSTE | ESTORNO | QUEBRA | USO_INTERNO
    lote             VARCHAR(40),
    validade         DATE,
    custo_unitario   DECIMAL(10,4),
    pedido_compra_id BIGINT NULL,
    pedido_id        BIGINT NULL,
    usuario_id       BIGINT        NOT NULL,
    created_at       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_em_ingrediente   FOREIGN KEY (ingrediente_id)   REFERENCES ingrediente (id),
    CONSTRAINT fk_em_pedido_compra FOREIGN KEY (pedido_compra_id) REFERENCES pedido_compra (id),
    CONSTRAINT fk_em_pedido        FOREIGN KEY (pedido_id)        REFERENCES pedido (id),
    CONSTRAINT fk_em_usuario       FOREIGN KEY (usuario_id)       REFERENCES usuario (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE INDEX idx_em_ingrediente ON estoque_movimentacao (ingrediente_id, created_at);
