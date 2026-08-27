// npm init
// npm i express mysql2 bcrypt
// node index.js
// http://localhost:3000/cliente

const express = require("express")
const app = express()
const port = 3000
app.use(express.json())

const db = require("./db")
const bcrypt = require("bcrypt")

// 1. Cadastrar um cliente (POST)
app.post("/cliente", async (req, res) => {
    try {
        const cliente = req.body
        const senhaCript = bcrypt.hashSync(cliente.senha, 10)
        cliente.senha = senhaCript

        const resultado = await db.pool.query(
            `INSERT INTO cliente (
                nome, cpf, celular, email, senha
            ) VALUES ( ?, ?, ?, ?, ? )`,
            [cliente.nome, cliente.cpf, cliente.celular, cliente.email, cliente.senha]
        )

        res.status(201).json({
            mensagem: "Cliente cadastrado, ID = " + resultado[0].insertId
        })
    } catch (error) {
        res.status(500).json({ erro: error.message })
    }
})

// 2. Consulta de todos os clientes (GET)
app.get("/cliente", async (req, res) => {
    try {
        const [linhas] = await db.pool.query(
            "SELECT id, nome, cpf, celular, email FROM cliente"
        )
        res.status(200).json(linhas)
    } catch (error) {
        res.status(500).json({ erro: error.message })
    }
})

// 3. Consulta de um cliente específico por ID (GET)
app.get("/cliente/:id", async (req, res) => {
    try {
        const { id } = req.params
        const [linhas] = await db.pool.query(
            "SELECT id, nome, cpf, celular, email FROM cliente WHERE id = ?",
            [id]
        )

        if (linhas.length === 0) {
            return res.status(404).json({ mensagem: "Cliente não encontrado" })
        }

        res.status(200).json(linhas[0])
    } catch (error) {
        res.status(500).json({ erro: error.message })
    }
})

// 4. Alteração dos dados de um cliente (PUT)
app.put("/cliente/:id", async (req, res) => {
    try {
        const { id } = req.params
        const { nome, cpf, celular, email, senha } = req.body

        // Se a senha for enviada na atualização, faz o hash novamente
        let senhaCript = null
        if (senha) {
            senhaCript = bcrypt.hashSync(senha, 10)
        }

        const [resultado] = await db.pool.query(
            `UPDATE cliente 
             SET nome = ?, cpf = ?, celular = ?, email = ?
                 ${senhaCript ? ", senha = ?" : ""}
             WHERE id = ?`,
            senhaCript 
                ? [nome, cpf, celular, email, senhaCript, id]
                : [nome, cpf, celular, email, id]
        )

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensagem: "Cliente não encontrado para alteração" })
        }

        res.status(200).json({ mensagem: "Cliente atualizado com sucesso!" })
    } catch (error) {
        res.status(500).json({ erro: error.message })
    }
})

// 5. Exclusão de um cliente (DELETE)
app.delete("/cliente/:id", async (req, res) => {
    try {
        const { id } = req.params
        const [resultado] = await db.pool.query(
            "DELETE FROM cliente WHERE id = ?",
            [id]
        )

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensagem: "Cliente não encontrado para exclusão" })
        }

        res.status(200).json({ mensagem: "Cliente excluído com sucesso!" })
    } catch (error) {
        res.status(500).json({ erro: error.message })
    }
})

app.listen(port, () => {
    console.log("API rodando na porta " + port)
})