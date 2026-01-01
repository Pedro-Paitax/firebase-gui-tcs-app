// backend/server.ts
require("dotenv").config();
const express = require("express");
const admin = require("firebase-admin");
const cors = require("cors");
const serviceAccount = require("./serviceAccountKey.json"); // JSON local

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();
const app = express();

app.use(cors());
app.use(express.json());

// Rota unificada: Cria ou Atualiza usuário
app.post("/create-user", async (req, res) => {
  try {
    // 1. Separa dados essenciais do resto (...dadosExtras pega tudo: senioridade, area, etc)
    const { nome, email, cpf, ...dadosExtras } = req.body;

    if (!nome || !email || !cpf) {
      return res.status(400).json({ error: "Campos obrigatórios: nome, email, cpf" });
    }

    const cpfLimpo = cpf.replace(/\D/g, "");

    // 2. Lógica do Auth (Cria ou Recupera UID)
    let uid;
    try {
      const userRecord = await admin.auth().createUser({
        email,
        password: cpfLimpo, // CPF como senha
        displayName: nome,
      });
      uid = userRecord.uid;
      console.log(`[Auth] Usuário criado: ${email}`);
    } catch (err) {
      if (err.code === "auth/email-already-exists") {
        console.log(`[Auth] Usuário já existe, recuperando UID: ${email}`);
        const userRecord = await admin.auth().getUserByEmail(email);
        uid = userRecord.uid;
      } else {
        throw err;
      }
    }

    // 3. Preparação dos dados para o Firestore
    // Se 'dadosExtras' tiver chaves (veio do form completo), consideramos o perfil completo
    const isFullProfile = Object.keys(dadosExtras).length > 0;

    const userPayload = {
      nomeCompleto: nome,
      email,
      cpf: cpfLimpo,
      // Se não enviou agenda, não sobrescreve a existente (undefined é ignorado no merge)
      // Se for novo, agenda pode ser iniciada depois
      profileCompleted: isFullProfile, 
      ...dadosExtras, // <--- AQUI ESTÁ A CORREÇÃO: Espalha senioridade, area, linkedin, etc.
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    // Adiciona createdAt apenas se for criação (hackzinho visual, o merge cuida do resto)
    // O set com merge: true cria se não existe, ou atualiza se existe.
    const userRef = db.collection("users").doc(uid);
    
    // Verificamos se é criação para definir createdAt
    const docSnap = await userRef.get();
    if (!docSnap.exists) {
      userPayload.createdAt = admin.firestore.FieldValue.serverTimestamp();
      userPayload.agenda = []; // Inicializa agenda vazia apenas na criação
    }

    await userRef.set(userPayload, { merge: true });
    
    console.log(`[Firestore] Dados salvos para: ${email}. Profile Completed: ${isFullProfile}`);

    res.json({ success: true, email, uid, profileCompleted: isFullProfile });

  } catch (err) {
    console.error(`Erro ao processar usuário ${req.body.email}:`, err);
    res.status(500).json({ error: "Erro interno no servidor", details: err.message });
  }
});

app.listen(4000, () => console.log("Backend rodando na porta 4000"));