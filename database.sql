CREATE DATABASE IF NOT EXISTS concesionario_rally_enduro;
USE concesionario_rally_enduro;

-- =========================================
-- TABLA USUARIOS
-- CORRECCIÓN: se agrega columna descripcion
-- =========================================
CREATE TABLE usuarios (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    nombre          VARCHAR(100) NOT NULL,
    usuario_login   VARCHAR(50)  NOT NULL UNIQUE,
    password        VARCHAR(255) NOT NULL,
    cedula          VARCHAR(20)  NOT NULL UNIQUE,
    descripcion     VARCHAR(500) NOT NULL DEFAULT '',
    fecha_registro  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- TABLA PRODUCTOS
-- =========================================
CREATE TABLE productos (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    nombre     VARCHAR(100)    NOT NULL,
    precio     DECIMAL(10,2)   NOT NULL,
    imagen     VARCHAR(255),
    tipo       VARCHAR(20),
    categoria  VARCHAR(20),
    descuento  DECIMAL(5,2)
);

-- =========================================
-- TABLA CARRITOS
-- CORRECCIÓN: producto_nombre no tenía NOT NULL en SQL
-- pero el modelo EF lo marcaba IsRequired — ahora consistente
-- =========================================
CREATE TABLE carritos (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id      INT             NOT NULL,
    producto_nombre VARCHAR(100),
    producto_precio DECIMAL(10,2),
    fecha_agregado  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (usuario_id)
    REFERENCES usuarios(id)
    ON DELETE CASCADE
);

-- =========================================
-- TABLA COMPRAS
-- =========================================
CREATE TABLE compras (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id   INT           NOT NULL,
    total        DECIMAL(10,2),
    fecha_compra DATETIME      NOT NULL,
    referencia   VARCHAR(30)   NOT NULL,

    FOREIGN KEY (usuario_id)
    REFERENCES usuarios(id)
    ON DELETE CASCADE
);

-- =========================================
-- TABLA DETALLE COMPRAS
-- =========================================
CREATE TABLE detalle_compras (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    compra_id       INT           NOT NULL,
    producto_nombre VARCHAR(100),
    producto_precio DECIMAL(10,2),

    FOREIGN KEY (compra_id)
    REFERENCES compras(id)
    ON DELETE CASCADE
);

-- =========================================
-- INSERTAR VEHÍCULOS
-- =========================================
INSERT INTO productos
(nombre, precio, imagen, tipo, categoria, descuento)
VALUES
('Subaru WRX STI Rally Edition',    185000000, 'img/wrxsti.jpg',       'Carro', 'Normal', 0),
('Mitsubishi Lancer Evolution X',   210000000, 'img/evox.jpg',         'Carro', 'Normal', 0),
('Toyota GR Yaris Rally',           195000000, 'img/yarisgr.jpg',      'Carro', 'Oferta', 5),
('Ford Focus RS Rally',             175000000, 'img/focusrs.jpg',      'Carro', 'Normal', 0),
('Audi Quattro Sport Rally',        320000000, 'img/quattro.jpg',      'Carro', 'Oferta', 10),
('KTM 450 EXC-F',                    68000000, 'img/ktm450.jpg',       'Moto',  'Normal', 0),
('Honda CRF450RX',                   72000000, 'img/crf450rx.jpg',     'Moto',  'Normal', 0),
('Yamaha WR450F',                    69000000, 'img/wr450f.jpg',       'Moto',  'Oferta', 7),
('Husqvarna FE 501',                 76000000, 'img/husqvarna501.jpg', 'Moto',  'Normal', 0),
('Beta RR Racing 480',               71000000, 'img/beta480.jpg',      'Moto',  'Oferta', 6);