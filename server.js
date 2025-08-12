// server.js
require('dotenv').config();
const express = require('express');
const path = require('path');
const pool = require('./db'); //nuestro pool de mysql
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

//Middlewares
app.use(cors()); //permitir peticiones desde front (si lo abrimos desde otro origen)
app.use(express.json()); //parsea JSON en body
app.use(express.urlencoded({extended: true}));

// ruta para main.html
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/public/main.html');
});

// servir estaticos
app.use(express.static(path.join(__dirname, 'public'))); // sirve index.html y assets


// --- rutas API CRUD para 'users' ---

// 1) obtener lista de usuarios (GET)
app.get('/api/empresa/cliente', async (req, res) =>{
    try {
        const [rows] = await pool.query('SELECT * FROM cliente ORDER BY id DESC');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error en la base de datos'});
    }
});

// 1) obtener lista de usuarios (GET)
app.get('/api/empresa/facturaccion', async (req, res) =>{
    try {
        const [rows] = await pool.query('SELECT * FROM facturaccion ORDER BY id DESC');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error en la base de datos'});
    }
});

// 1) obtener lista de usuarios (GET)  no se si va (duplique por tabla)-----------------------------------------------------------------------
app.get('/api/empresa/transaccion', async (req, res) =>{
    try {
        const [rows] = await pool.query('SELECT * FROM transaccion ORDER BY id DESC');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error en la base de datos'});
    }
});

// 2) obtener un usuario por id  no se si va (duplique por tabla)-----------------------------------------------------------------------
app.get('/api/empresa/cliente/:id', async (req, res) =>{
    try {
        const {id} = req.params;
        const [rows] = await pool.query('SELECT * FROM cliente WHERE id = ?', [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Usuario no encontrado' });
        } 
       
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error en la base de datos'});
    }
});

// 2) no se si va (duplique por tabla)-----------------------------------------------------------------------
app.get('/api/empresa/facturaccion/:id', async (req, res) =>{
    try {
        const {id} = req.params;
        const [rows] = await pool.query('SELECT * FROM facturaccion WHERE id = ?', [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Usuario no encontrado' });
        } 
       
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error en la base de datos'});
    }
});

// 2) no se si va (duplique por tabla)-----------------------------------------------------------------------
app.get('/api/empresa/transaccion/:id', async (req, res) =>{
    try {
        const {id} = req.params;
        const [rows] = await pool.query('SELECT * FROM transaccion WHERE id = ?', [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Usuario no encontrado' });
        } 
       
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error en la base de datos'});
    }
});

// 3) crear usuario (POST)
app.post('/api/empresa/cliente', async (req, res) => {
    try {
        const { nombre, identificacion, direccion, telefono, correo} = req.body;
        //validacion basica
        if (!nombre || !correo) return res.status(400).json({ message: 'nombre y correo son obligatorios'});

        const [result] = await pool.query(
            'INSERT INTO cliente (nombre, identificacion, direccion, telefono, correo) VALUES (?, ?, ?, ?, ?)',
            [nombre, identificacion, direccion, telefono, correo || null]
        );
        
        // result.insertId tiene el id del nuevo registro
        const [rows] = await pool.query('SELECT * FROM cliente WHERE id = ?', [result.insertId]);
        res.status(201).json(rows[0]);
    } catch (err) {
        console.error(err);
        // manejo simple de error de duplicado (email UNIQUE)
        if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: 'correo ya existe' });
        res.status(500).json({ error: 'Error en la base de datos' });
    }
});

// 3) crear usuario (POST) no se si va (duplique por tabla)-----------------------------------------------------------------------
app.post('/api/empresa/facturaccion', async (req, res) => {
    try {
        const { plataforma, numerofactura, periodofactura, montofactura } = req.body;
        
        const [result] = await pool.query(
            'INSERT INTO facturaccion (plataforma, numerofactura, periodofactura, montofactura) VALUES (?, ?, ?, ?)',
            [plataforma, numerofactura, periodofactura, montofactura || null]
        );
        
        // result.insertId tiene el id del nuevo registro
        const [rows] = await pool.query('SELECT * FROM facturaccion WHERE id = ?', [result.insertId]);
        res.status(201).json(rows[0]);
    } catch (err) {
        console.error(err);
    }
});

// 3) crear usuario (POST) no se si va (duplique por tabla)-----------------------------------------------------------------------
app.post('/api/empresa/transaccion', async (req, res) => {
    try {
        const { tipotransaccion, montotransaccion, estadotransaccion, fechatransaccion, metodopagado} = req.body;

        const [result] = await pool.query(
            'INSERT INTO transaccion (tipotransaccion, montotransaccion, estadotransaccion, fechatransaccion, metodopagado) VALUES (?, ?, ?, ?, ?)',
            [tipotransaccion, montotransaccion, estadotransaccion, fechatransaccion, metodopagado || null]
        );
        
        // result.insertId tiene el id del nuevo registro
        const [rows] = await pool.query('SELECT * FROM cliente WHERE id = ?', [result.insertId]);
        res.status(201).json(rows[0]);
    } catch (err) {
        console.error(err);
    }
});

// 4) actualizar usuario (PUT)
app.put('/api/empresa/cliente/:id', async (req, res) => {
    try {
        const { nombre, identificacion, direccion, telefono, correo } = req.body;
        const { id } = req.params;
        const [result] = await pool.query(
           'UPDATE cliente SET nombre = ?, identificacion = ?, direccion = ?, telefono = ?, correo = ? WHERE id = ?', [nombre, identificacion, direccion, telefono, correo || null, id] 
        );
        
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Usuario no encontrado'});
        const [rows] = await pool.query('SELECT * FROM cliente WHERE id = ?', [id]);
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error en la base de datos' });
    }
});

// 4) actualizar usuario (PUT) no se si va (duplique por tabla)-----------------------------------------------------------------------
app.put('/api/empresa/facturaccion/:id', async (req, res) => {
    try {
        const { plataforma, numerofactura, periodofactura, montofactura } = req.body;
        const { id } = req.params;
        const [result] = await pool.query(
           'UPDATE facturaccion SET plataforma = ?, numerofactura = ?, periodofactura = ?, montofactura = ?', [plataforma, numerofactura, periodofactura, montofactura || null, id] 
        );
        
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Usuario no encontrado'});
        const [rows] = await pool.query('SELECT * FROM facturaccion WHERE id = ?', [id]);
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error en la base de datos' });
    }
});


// 4) actualizar usuario (PUT) no se si va (duplique por tabla)-----------------------------------------------------------------------
app.put('/api/empresa/transaccion/:id', async (req, res) => {
    try {
        const { tipotransaccion, montotransaccion, estadotransaccion, fechatransaccion, montopagado } = req.body;
        const { id } = req.params;
        const [result] = await pool.query(
           'UPDATE transaccion SET tipotransaccion = ?, montotransaccion = ?, estadotransaccion = ?, fechatransaccion = ?, montopagado = ?', [tipotransaccion, montotransaccion, estadotransaccion, fechatransaccion, montopagado || null, id] 
        );
        
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Usuario no encontrado'});
        const [rows] = await pool.query('SELECT * FROM empresa WHERE id = ?', [id]);
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error en la base de datos' });
    }
});

// 5) borrar usuario (DELETE)
app.delete('/api/empresa/cliente/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query('DELETE FROM cliente WHERE id = ?', [id]);
        if (result.affectedRows === 0) return res.status(400).json({ message: 'Usuario no encontrado' });
        res.json({ message: 'Usuario eliminado'});
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error en la base de datos' });
    }
});

// 5) borrar usuario (DELETE) no se si va (duplique por tabla)-----------------------------------------------------------------------
app.delete('/api/empresa/facturaccion/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query('DELETE FROM facturaccion WHERE id = ?', [id]);
        if (result.affectedRows === 0) return res.status(400).json({ message: 'Usuario no encontrado' });
        res.json({ message: 'Usuario eliminado'});
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error en la base de datos' });
    }
});

// 5) borrar usuario (DELETE) no se si va (duplique por tabla)-----------------------------------------------------------------------
app.delete('/api/empresa/transaccion/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query('DELETE FROM transaccion WHERE id = ?', [id]);
        if (result.affectedRows === 0) return res.status(400).json({ message: 'Usuario no encontrado' });
        res.json({ message: 'Usuario eliminado'});
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error en la base de datos' });
    }
});

// iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});