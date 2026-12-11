
const express = require('express');
const cors = require('cors');
const sql = require('mssql');
require('dotenv').config();
const bcrypt = require('bcryptjs');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Configuración de SQL Server
const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE,
    options: {
        encrypt: false,
        trustServerCertificate: true,
        instanceName: process.env.DB_INSTANCE
    }
};

// Ruta principal
app.get('/', (req, res) => {
    res.json({
        estado: 'OK',
        mensaje: 'Servidor CREA MARKET funcionando correctamente'
    });
});

// Verificar conexión con SQL Server
app.get('/health', async (req, res) => {
    try {
        const pool = await sql.connect(dbConfig);

        const resultado = await pool.request().query(
            'SELECT DB_NAME() AS BaseDatos'
        );

        res.json({
            estado: 'OK',
            mensaje: 'Conexión exitosa con SQL Server',
            baseDatos: resultado.recordset[0].BaseDatos
        });

    } catch (error) {
        console.error('Error de conexión:', error.message);

        res.status(500).json({
            estado: 'ERROR',
            mensaje: error.message
        });
    }
});

// Consultar categorías
app.get('/categorias', async (req, res) => {
    try {
        const pool = await sql.connect(dbConfig);

        const resultado = await pool.request().query(
            'SELECT * FROM Categorias WHERE Estado = 1'
        );

        res.json(resultado.recordset);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ mensaje: 'Error al consultar categorías' });
    }
});


// CONSULTAR OBRAS Y SUS LICENCIAS

app.get('/obras', async (req, res) => {
    try {
        const pool = await sql.connect(dbConfig);

        const resultado = await pool.request().query(`
            SELECT
                O.IdObra,
                O.Titulo,
                O.Descripcion,
                O.Precio,
                O.Cantidad,
                O.Imagen,
                C.Nombre AS Categoria,
                U.Nombre AS Artista,
                L.IdLicencia,
                L.NombreLicencia AS Licencia,
                L.Descripcion AS DescripcionLicencia,
                L.CondicionesUso,
                L.Precio AS PrecioLicencia
            FROM Obras O
            INNER JOIN Categorias C
                ON O.IdCategoria = C.IdCategoria
            INNER JOIN Usuarios U
                ON O.IdUsuario = U.IdUsuario
            LEFT JOIN Licencias L
                ON O.IdObra = L.IdObra
                AND L.Estado = 1
            WHERE O.Estado = 1
            ORDER BY O.IdObra DESC
        `);

        res.json(resultado.recordset);

    } catch (error) {
        console.error('Error al consultar obras:', error.message);
        res.status(500).json({
            mensaje: 'Error al consultar obras',
            detalle: error.message
        });
    }
});



// REGISTRAR OBRA Y SU LICENCIA EN SQL SERVER

app.post('/obras', async (req, res) => {
    const {
        titulo,
        descripcion,
        precio,
        cantidad,
        imagen,
        categoria,
        licencia
    } = req.body;

    // Validaciones básicas
    if (
        !titulo?.trim() ||
        !categoria?.trim() ||
        !licencia?.trim() ||
        !Number.isFinite(Number(precio)) ||
        Number(precio) < 0 ||
        !Number.isInteger(Number(cantidad)) ||
        Number(cantidad) < 1
    ) {
        return res.status(400).json({
            mensaje: 'Completa correctamente los datos obligatorios de la obra.'
        });
    }

    // Usuario de demostración temporal.
    // Se reemplazará por el usuario autenticado cuando conectemos el login.
    const idUsuario = 1;

    let transaction;

    try {
        const pool = await sql.connect(dbConfig);
        transaction = new sql.Transaction(pool);
        await transaction.begin();

        // Buscar la categoría por su nombre real en SQL Server
        const consultaCategoria = await transaction.request()
            .input('NombreCategoria', sql.NVarChar(100), categoria.trim())
            .query(`
                SELECT IdCategoria
                FROM Categorias
                WHERE Nombre = @NombreCategoria AND Estado = 1
            `);

        if (consultaCategoria.recordset.length === 0) {
            await transaction.rollback();
            return res.status(400).json({
                mensaje: `La categoría "${categoria}" no existe en SQL Server.`
            });
        }

        const idCategoria = consultaCategoria.recordset[0].IdCategoria;

        // Registrar la obra
        const resultadoObra = await transaction.request()
            .input('IdUsuario', sql.Int, idUsuario)
            .input('IdCategoria', sql.Int, idCategoria)
            .input('Titulo', sql.NVarChar(150), titulo.trim())
            .input('Descripcion', sql.NVarChar(1000), descripcion || '')
            .input('Precio', sql.Decimal(10, 2), Number(precio))
            .input('Cantidad', sql.Int, Number(cantidad))
            .input('Imagen', sql.NVarChar(500), imagen || null)
            .query(`
                INSERT INTO Obras
                    (IdUsuario, IdCategoria, Titulo, Descripcion,
                     Precio, Cantidad, Imagen)
                OUTPUT INSERTED.IdObra
                VALUES
                    (@IdUsuario, @IdCategoria, @Titulo, @Descripcion,
                     @Precio, @Cantidad, @Imagen)
            `);

        const idObra = resultadoObra.recordset[0].IdObra;

        // Registrar la licencia asociada a la obra
        await transaction.request()
            .input('IdObra', sql.Int, idObra)
            .input('NombreLicencia', sql.NVarChar(150), licencia.trim())
            .input('DescripcionLicencia', sql.NVarChar(1000),
                `Licencia de ${licencia.trim()}`)
            .input('CondicionesUso', sql.NVarChar(1500),
                `Condiciones de uso: ${licencia.trim()}. El uso de la obra debe respetar las condiciones acordadas con su creador.`)
            .input('PrecioLicencia', sql.Decimal(10, 2), 0)
            .query(`
                INSERT INTO Licencias
                    (IdObra, NombreLicencia, Descripcion,
                     CondicionesUso, Precio)
                VALUES
                    (@IdObra, @NombreLicencia, @DescripcionLicencia,
                     @CondicionesUso, @PrecioLicencia)
            `);

        await transaction.commit();

        res.status(201).json({
            estado: 'OK',
            mensaje: 'Obra y licencia registradas correctamente.',
            IdObra: idObra
        });

    } catch (error) {
        if (transaction) {
            try {
                await transaction.rollback();
            } catch (errorRollback) {
                console.error('Error al revertir transacción:', errorRollback.message);
            }
        }

        console.error('Error al registrar obra:', error.message);

        res.status(500).json({
            estado: 'ERROR',
            mensaje: 'No se pudo registrar la obra.',
            detalle: error.message
        });
    }
});



// REGISTRAR USUARIOS EN SQL SERVER
app.post('/registro', async (req, res) => {
    try {
        const {
            nombre,
            apellido,
            correo,
            password,
            confirmarPassword,
            tipoUsuario
        } = req.body;

        // Validar campos obligatorios
        if (
            !nombre?.trim() ||
            !apellido?.trim() ||
            !correo?.trim() ||
            !password ||
            !confirmarPassword ||
            !tipoUsuario
        ) {
            return res.status(400).json({
                mensaje: 'Todos los campos son obligatorios.'
            });
        }

        // Validar correo
        const correoNormalizado = correo.trim().toLowerCase();
        const expresionCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!expresionCorreo.test(correoNormalizado)) {
            return res.status(400).json({
                mensaje: 'El correo electrónico no es válido.'
            });
        }

        // Validar contraseña
        if (password.length < 8) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener al menos 8 caracteres.'
            });
        }

        if (password !== confirmarPassword) {
            return res.status(400).json({
                mensaje: 'Las contraseñas no coinciden.'
            });
        }

        // Validar tipo de usuario
        if (!['ARTISTA', 'COMPRADOR'].includes(tipoUsuario)) {
            return res.status(400).json({
                mensaje: 'El tipo de usuario no es válido.'
            });
        }

        const pool = await sql.connect(dbConfig);

        // Comprobar si el correo ya existe
        const usuarioExistente = await pool.request()
            .input('Correo', sql.NVarChar(150), correoNormalizado)
            .query(`
                SELECT IdUsuario
                FROM Usuarios
                WHERE Correo = @Correo
            `);

        if (usuarioExistente.recordset.length > 0) {
            return res.status(409).json({
                mensaje: 'Este correo electrónico ya está registrado.'
            });
        }

        // Proteger la contraseña
        const passwordHash = await bcrypt.hash(password, 10);

        // Registrar usuario
        const resultado = await pool.request()
            .input('Nombre', sql.NVarChar(100), nombre.trim())
            .input('Apellido', sql.NVarChar(100), apellido.trim())
            .input('Correo', sql.NVarChar(150), correoNormalizado)
            .input('PasswordHash', sql.NVarChar(255), passwordHash)
            .input('TipoUsuario', sql.NVarChar(20), tipoUsuario)
            .query(`
                INSERT INTO Usuarios (
                    Nombre,
                    Apellido,
                    Correo,
                    PasswordHash,
                    TipoUsuario,
                    FechaRegistro,
                    Estado
                )
                OUTPUT
                    INSERTED.IdUsuario,
                    INSERTED.Nombre,
                    INSERTED.Apellido,
                    INSERTED.Correo,
                    INSERTED.TipoUsuario
                VALUES (
                    @Nombre,
                    @Apellido,
                    @Correo,
                    @PasswordHash,
                    @TipoUsuario,
                    GETDATE(),
                    1
                )
            `);

        res.status(201).json({
            estado: 'OK',
            mensaje: 'Usuario registrado correctamente.',
            usuario: resultado.recordset[0]
        });

    } catch (error) {
        console.error('Error al registrar usuario:', error.message);

        if (error.number === 2627 || error.number === 2601) {
            return res.status(409).json({
                mensaje: 'Este correo electrónico ya está registrado.'
            });
        }

        res.status(500).json({
            estado: 'ERROR',
            mensaje: 'No se pudo registrar el usuario.',
            detalle: error.message
        });
    }
});


// INICIAR SESIÓN
app.post('/login', async (req, res) => {
    try {
        const { correo, password } = req.body;

        if (!correo?.trim() || !password) {
            return res.status(400).json({
                mensaje: 'Ingresa tu correo y contraseña.'
            });
        }

        const correoNormalizado = correo.trim().toLowerCase();

        const pool = await sql.connect(dbConfig);

        const resultado = await pool.request()
            .input('Correo', sql.NVarChar(150), correoNormalizado)
            .query(`
                SELECT
                    IdUsuario,
                    Nombre,
                    Apellido,
                    Correo,
                    PasswordHash,
                    TipoUsuario,
                    Estado
                FROM Usuarios
                WHERE Correo = @Correo
            `);

        if (resultado.recordset.length === 0) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos.'
            });
        }

        const usuario = resultado.recordset[0];

        if (!usuario.Estado) {
            return res.status(403).json({
                mensaje: 'Esta cuenta se encuentra inactiva.'
            });
        }

        const passwordValida = await bcrypt.compare(
            password,
            usuario.PasswordHash
        );

        if (!passwordValida) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos.'
            });
        }

        res.json({
            estado: 'OK',
            mensaje: 'Inicio de sesión exitoso.',
            usuario: {
                idUsuario: usuario.IdUsuario,
                nombre: usuario.Nombre,
                apellido: usuario.Apellido,
                correo: usuario.Correo,
                tipoUsuario: usuario.TipoUsuario
            }
        });

    } catch (error) {
        console.error('Error al iniciar sesión:', error.message);

        res.status(500).json({
            estado: 'ERROR',
            mensaje: 'No se pudo iniciar sesión.'
        });
    }
});


// Iniciar servidor
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`CREA MARKET funcionando en puerto ${PORT}`);
});
