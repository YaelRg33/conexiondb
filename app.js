const express = require("express")
const mysql= require("mysql2")
var bodyParser=require('body-parser')
const req = require("express/lib/request")
const res = require("express/lib/response")
var app=express()
var con=mysql.createConnection({
    host:'snupi.bullnodes.com',
    user:'snupibullnodes_conexdb',
    password:'Corredor_18',
    database:'snupibullnodes_conexdb'
})
con.connect();

app.use(bodyParser.json())

app.use(bodyParser.urlencoded({
    extended:true
}))
app.use(express.static('public'))
app.get("/", (req, res) => {
    res.sendFile(__dirname + "/public/index.html");
});

app.post('/agregarUsuario',(req,res)=>{
        let nombre=req.body.nombre
        let id=req.body.id

        con.query('INSERT INTO usuario (id_usuario, nombre) VALUES (?, ?)', [id, nombre], (err, respuesta, fields) => {
            if (err) {
                console.log("Error al conectar", err);
                return res.status(500).send("Error al conectar");
            }
           
            return res.send(`<h1>Nombre:</h1> ${nombre}`);
        });
    
})

app.listen(10000,()=>{
    console.log('Servidor escuchando en el puerto 10000')
})

app.get('/obtenerUsuario',(req,res)=>{
    con.query('select * from usuario', (err,respuesta, fields)=>{
        if(err) return console.log('ERROR: ', err);
        
        let userHTML = ``;
        respuesta.forEach(user => {
            userHTML += `<tr><td>${user.id_usuario}</td><td>${user.nombre}</td></tr>`;
        });
        return res.send(`<table>
                    <tr>
                        <th>ID</th>
                        <th>Nombre</th>
                    </tr>
                    ${userHTML}
            </table>`
        );
    });
});

app.post('/borrarUsuario', (req, res) => {
    const id = req.body.id;
    console.log("borraste un usuario")
    con.query('DELETE FROM usuario WHERE nombre = ?', [id], (err, resultado, fields) => {

        if (err) {
            console.error('Error al borrar el usuario:', err);
            return res.status(500).send("Ingresa datos correctos");
        }
        if (resultado.affectedRows === 0) {
            return res.status(404).send("Usuario no encontrado");
        }
        return res.send(`Usuario con nombre ${id} borrado correctamente`);
    });
});

app.post('/editarUsuario', (req, res) => {
    const nombre = req.body.nombre;
    const nuevoNombre = req.body.nuevoNombre;
    
    con.query('UPDATE usuario SET nombre = ? WHERE nombre = ?', [nuevoNombre, nombre], (err, resultado, fields) => {
        if(err){
            console.log("Error al intentar actualizar el usuario", err);
            return res.status(500).send("Error al intentar actualizar el usuario");
        }
        if(resultado.affectedRows===0){
            return res.status(404).send("Usuario sin encontrar");
        
        }
        return res.send(`Usuario con el nombre ${nombre} actualizado. El nuevo nombre es: ${nuevoNombre}`);
    })
})