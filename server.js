const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();
app.use(express.json());

const JWT_SECRET = "minhaSenhaSuperSecreta";

const usuarios = [];

const alunos = [
    { id: 1, nome: "João Silva", ra: "2024001", nota1: 8, nota2: 7 },
    { id: 2, nome: "Maria Souza", ra: "2024002", nota1: 5, nota2: 6 },
    { id: 3, nome: "Pedro Santos", ra: "2024003", nota1: 4, nota2: 3 }
];

function auth(req, res, next) {
    const header = req.headers.authorization;

    if (!header) {
        return res.status(401).json({ message: "Token não informado." });
    }

    const token = header.split(" ")[1];

    try {
        jwt.verify(token, JWT_SECRET);
        next();
    } catch {
        return res.status(401).json({ message: "Token inválido." });
    }
}

app.post("/register", async (req, res) => {
    const { usuario, senha } = req.body;

    const exists = usuarios.find(u => u.usuario === usuario);

    if (exists) {
        return res.status(400).json({ message: "Usuário já existe." });
    }

    const hash = await bcrypt.hash(senha, 10);

    usuarios.push({ usuario, senha: hash });

    res.status(201).json({ message: "Usuário cadastrado." });
});

app.post("/login", async (req, res) => {
    const { usuario, senha } = req.body;

    const user = usuarios.find(u => u.usuario === usuario);

    if (!user) {
        return res.status(401).json({ message: "Usuário ou senha inválidos." });
    }

    const ok = await bcrypt.compare(senha, user.senha);

    if (!ok) {
        return res.status(401).json({ message: "Usuário ou senha inválidos." });
    }

    const token = jwt.sign(
        { usuario },
        JWT_SECRET,
        { expiresIn: "1h" }
    );

    res.json({ token });
});

app.get("/alunos", auth, (req, res) => {
    res.json(alunos);
});

app.get("/alunos/medias", auth, (req, res) => {
    res.json(
        alunos.map(a => ({
            nome: a.nome,
            media: (a.nota1 + a.nota2) / 2
        }))
    );
});

app.get("/alunos/aprovados", auth, (req, res) => {
    res.json(
        alunos.map(a => ({
            nome: a.nome,
            status: ((a.nota1 + a.nota2) / 2) >= 6 ? "aprovado" : "reprovado"
        }))
    );
});

app.get("/alunos/:id", auth, (req, res) => {
    const aluno = alunos.find(a => a.id === Number(req.params.id));

    if (!aluno) {
        return res.status(404).json({ message: "Aluno não encontrado." });
    }

    res.json(aluno);
});

app.post("/alunos", auth, (req, res) => {
    alunos.push(req.body);
    res.status(201).json({ message: "Aluno criado." });
});

app.put("/alunos/:id", auth, (req, res) => {
    const aluno = alunos.find(a => a.id === Number(req.params.id));

    if (!aluno) {
        return res.status(404).json({ message: "Aluno não encontrado." });
    }

    Object.assign(aluno, req.body);

    res.json({ message: "Aluno atualizado." });
});

app.delete("/alunos/:id", auth, (req, res) => {
    const index = alunos.findIndex(a => a.id === Number(req.params.id));

    if (index === -1) {
        return res.status(404).json({ message: "Aluno não encontrado." });
    }

    alunos.splice(index, 1);

    res.json({ message: "Aluno removido." });
});

app.listen(3000, () => {
    console.log("Servidor rodando na porta 3000.");
});