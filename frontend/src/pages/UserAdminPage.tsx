"use client";

import { useState, type ChangeEvent, type FormEvent, useRef } from "react";
import Papa from "papaparse";
import { 
  UserPlus, 
  FileSpreadsheet, 
  Terminal, 
  Loader2, 
  X,
  User,
  Briefcase,
  GraduationCap,
  Shirt,
  Save
} from "lucide-react";

type User = {
  nome: string;
  email: string;
  cpf: string;
};

type Log = {
  msg: string;
  type: "success" | "error";
  timestamp: string;
};

const initialFullForm = {
  nome: "", idade: "", email: "", telefone: "", cpf: "",
  apelido: "",
  senioridade: "Júnior", 
  areaInteresse: "Frontend",
  situacaoAtual: "Estudante",
  linkedin: "", 
  github: "",
  instituicao: "", curso: "", semestre: "1",
  tamanhoCamiseta: "M", usoImagem: false, compartilhamento: false
};

export default function UserAdminPage() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [cpf, setCpf] = useState("");
  const [logs, setLogs] = useState<Log[]>([]);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [fullFormData, setFullFormData] = useState(initialFullForm);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const apiUrl = "http://localhost:4000/create-user"; 

  const addLog = (msg: string, type: "success" | "error") => {
    const timestamp = new Date().toLocaleTimeString('pt-BR');
    setLogs((prev) => [{ msg, type, timestamp }, ...prev]);
  };

  const handleFullChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFullFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFullSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Validação básica
    if (!fullFormData.nome || !fullFormData.email || !fullFormData.cpf) {
      alert("Preencha pelo menos os dados obrigatórios (Nome, Email, CPF)");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fullFormData),
      });
      const data = await res.json();
      
      if (data.success) {
        addLog(`Cadastro Completo: ${fullFormData.nome}`, "success");
        setFullFormData(initialFullForm); 
        setIsDrawerOpen(false); 
      } else {
        addLog(`Erro Cadastro Completo: ${data.error}`, "error");
      }
    } catch (err) {
      addLog(`Erro de conexão: ${err}`, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSimpleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!nome || !email || !cpf) return alert("Preencha todos os campos");
    setLoading(true);
    try {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email, cpf }),
      });
      const data = await res.json();
      if (data.success) {
        addLog(`Rápido: ${email}`, "success");
        setNome(""); setEmail(""); setCpf("");
      } else {
        addLog(`Erro: ${data.error}`, "error");
      }
    } catch (err) { addLog(`Erro: ${err}`, "error"); } 
    finally { setLoading(false); }
  };

  const uploadCSV = () => {
    if (!csvFile) return;
    setLoading(true);
    
    Papa.parse<any>(csvFile, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true, 
      complete: async (results) => {
        console.log("Linhas encontradas:", results.data.length);
        
        if (results.data.length === 0) {
          addLog("O CSV está vazio ou ilegível.", "error");
          setLoading(false);
          return;
        }

        let successCount = 0;
        let errorCount = 0;

        for (const row of results.data) {
          try {
            if (!row.email && !row.cpf) continue;

            const res = await fetch(apiUrl, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(row), 
            });
            
            const data = await res.json();
            
            if (data.success) {
              addLog(`Criado: ${row.nome || row.email}`, "success");
              successCount++;
            } else {
              addLog(`Erro (${row.email}): ${data.error}`, "error");
              errorCount++;
            }
          } catch (err) {
            addLog(`Erro de conexão ao enviar ${row.email}`, "error");
            errorCount++;
          }
        }
        
        addLog(`Processamento Finalizado! Sucessos: ${successCount} | Falhas: ${errorCount}`, successCount > 0 ? "success" : "error");
        setLoading(false);
        setCsvFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      },
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-700 relative overflow-x-hidden">
      
      <header className="bg-white border-b border-slate-200 px-6 py-8 mb-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Painel Administrativo
            </h1>
            <p className="mt-2 text-lg text-slate-600">
              Tech Start Summit • Gerenciamento de Participantes
            </p>
          </div>
          
          <button
            onClick={() => setIsDrawerOpen(true)}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-5 py-3 rounded-lg font-semibold shadow-lg transition-all active:scale-95"
          >
            <UserPlus size={20} />
            Novo Cadastro Completo
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 pb-12">
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-fit">
            <div className="bg-slate-50 p-6 border-b border-slate-100 flex items-center gap-3">
              <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                <UserPlus size={20} />
              </div>
              <h2 className="text-lg font-bold text-slate-800">Cadastro Rápido</h2>
            </div>
            
            <div className="p-6">
              <form onSubmit={handleSimpleSubmit} className="flex flex-col gap-4">
                <input
                  type="text" placeholder="Nome Completo" value={nome} onChange={e => setNome(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />
                <input
                  type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />
                <input
                  type="text" placeholder="CPF" value={cpf} onChange={e => setCpf(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />
                <button type="submit" disabled={loading} className="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 text-white p-3 rounded-lg font-semibold transition-all">
                  {loading ? <Loader2 className="animate-spin mx-auto" /> : "Cadastrar Rápido"}
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2 flex flex-col gap-8">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col sm:flex-row items-center gap-6">
               <div className="flex-1 w-full">
                  <h3 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
                    <FileSpreadsheet className="text-emerald-600" size={20}/> Importar CSV
                  </h3>
                  <div className="relative">
                    <input type="file" accept=".csv" ref={fileInputRef} onChange={e => setCsvFile(e.target.files?.[0] || null)} 
                      className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"/>
                  </div>
               </div>
               <button onClick={uploadCSV} disabled={!csvFile || loading} 
                 className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-semibold transition-all disabled:opacity-50">
                 Processar
               </button>
            </div>

            <div className="bg-slate-900 rounded-2xl shadow-xl overflow-hidden border border-slate-800 flex-1 min-h-[300px]">
              <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex justify-between">
                <span className="text-slate-200 font-mono text-sm flex items-center gap-2"><Terminal size={14}/> System Logs</span>
                <div className="flex gap-1.5"><div className="w-3 h-3 rounded-full bg-red-500/20"/><div className="w-3 h-3 rounded-full bg-yellow-500/20"/><div className="w-3 h-3 rounded-full bg-green-500/20"/></div>
              </div>
              <div className="p-4 h-64 overflow-y-auto font-mono text-sm space-y-2">
                {logs.map((log, idx) => (
                  <div key={idx} className={`flex gap-2 ${log.type === 'success' ? 'text-emerald-400' : 'text-red-400'}`}>
                    <span className="opacity-50">[{log.timestamp}]</span> <span>{log.type === 'success' ? '➜' : '✖'} {log.msg}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>


      {isDrawerOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 transition-opacity"
          onClick={() => setIsDrawerOpen(false)}
        />
      )}

      <div className={`fixed top-0 right-0 h-full w-full md:w-[600px] bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out overflow-y-auto ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        <div className="sticky top-0 bg-white/95 backdrop-blur border-b border-slate-200 p-6 flex items-center justify-between z-10">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Cadastro Completo</h2>
            <p className="text-sm text-slate-500">Preencha todos os detalhes do participante.</p>
          </div>
          <button onClick={() => setIsDrawerOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X className="text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleFullSubmit} className="p-6 space-y-8">
          
          <section>
            <h3 className="flex items-center gap-2 text-indigo-600 font-bold mb-4 border-b pb-2 border-indigo-100">
              <User size={18} /> Dados Básicos
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Nome Completo</label>
                <input type="text" name="nome" value={fullFormData.nome} onChange={handleFullChange} className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Nome completo" />
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Apelido (Crachá)</label>
                <input type="text" name="apelido" value={fullFormData.apelido} onChange={handleFullChange} className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Como quer ser chamado" />
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Idade</label>
                <input type="number" name="idade" value={fullFormData.idade} onChange={handleFullChange} className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Ex: 25" />
              </div>
              
              <div className="md:col-span-2">
                 <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Email</label>
                 <input type="email" name="email" value={fullFormData.email} onChange={handleFullChange} className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="email@exemplo.com" />
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">CPF</label>
                <input type="text" name="cpf" value={fullFormData.cpf} onChange={handleFullChange} className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="000.000.000-00" />
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Telefone</label>
                <input type="text" name="telefone" value={fullFormData.telefone} onChange={handleFullChange} className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="(00) 00000-0000" />
              </div>
            </div>
          </section>

          <section>
            <h3 className="flex items-center gap-2 text-indigo-600 font-bold mb-4 border-b pb-2 border-indigo-100">
              <Briefcase size={18} /> Dados Profissionais
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Senioridade</label>
                <select name="senioridade" value={fullFormData.senioridade} onChange={handleFullChange} className="w-full p-2 border rounded bg-white">
                  <option>Nenhuma</option>
                  <option>Estagiário</option>
                  <option>Júnior</option>
                  <option>Pleno</option>
                  <option>Sênior</option>
                  <option>Especialista</option>
                  <option>Lead/Manager</option>
                </select>
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Área de Atuação/Interesse</label>
                <select name="areaInteresse" value={fullFormData.areaInteresse} onChange={handleFullChange} className="w-full p-2 border rounded bg-white">
                  <option>Frontend</option>
                  <option>Backend</option>
                  <option>Fullstack</option>
                  <option>Mobile</option>
                  <option>Dados / Analytics</option>
                  <option>Ciência de Dados</option>
                  <option>Machine Learning / IA</option>
                  <option>DevOps / Cloud</option>
                  <option>Segurança da Informação</option>
                  <option>QA / Testes</option>
                  <option>Produto</option>
                  <option>UX / UI Design</option>
                  <option>Growth / Marketing Tech</option>
                  <option>Inovação / Pesquisa</option>
                  <option>Gestão / Liderança Tech</option>
                  <option>Empreendedorismo</option>
                  <option>Outro</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Situação Atual</label>
                <select name="situacaoAtual" value={fullFormData.situacaoAtual} onChange={handleFullChange} className="w-full p-2 border rounded bg-white">
                  <option>Estudante</option>
                  <option>Empregado</option>
                  <option>Desempregado</option>
                  <option>Empreendedor</option>
                  <option>Transição de Carreira</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">LinkedIn (URL)</label>
                <input type="text" name="linkedin" value={fullFormData.linkedin} onChange={handleFullChange} className="w-full p-2 border rounded" placeholder="https://linkedin.com/in/..." />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Github / Portfólio (URL)</label>
                <input type="text" name="github" value={fullFormData.github} onChange={handleFullChange} className="w-full p-2 border rounded" placeholder="https://github.com/..." />
              </div>
            </div>
          </section>

          <section>
            <h3 className="flex items-center gap-2 text-indigo-600 font-bold mb-4 border-b pb-2 border-indigo-100">
              <GraduationCap size={18} /> Dados Acadêmicos
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Instituição</label>
                <input type="text" name="instituicao" value={fullFormData.instituicao} onChange={handleFullChange} className="w-full p-2 border rounded" placeholder="Universidade X" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Curso</label>
                <input type="text" name="curso" value={fullFormData.curso} onChange={handleFullChange} className="w-full p-2 border rounded" placeholder="Eng. de Software" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Semestre</label>
                <select name="semestre" value={fullFormData.semestre} onChange={handleFullChange} className="w-full p-2 border rounded bg-white">
                  {[...Array(10)].map((_, i) => <option key={i} value={i+1}>{i+1}º Semestre</option>)}
                  <option value="Concluido">Concluído</option>
                </select>
              </div>
            </div>
          </section>

          <section>
            <h3 className="flex items-center gap-2 text-indigo-600 font-bold mb-4 border-b pb-2 border-indigo-100">
              <Shirt size={18} /> Outros Dados
            </h3>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Tamanho de Camiseta</label>
                <div className="flex gap-2">
                  {['P', 'M', 'G', 'GG', 'XG'].map(size => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setFullFormData(prev => ({...prev, tamanhoCamiseta: size}))}
                      className={`px-4 py-2 rounded border font-bold text-sm transition-all ${
                        fullFormData.tamanhoCamiseta === size 
                        ? 'bg-indigo-600 text-white border-indigo-600' 
                        : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 mt-2">
                <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-slate-50 transition">
                  <input type="checkbox" name="usoImagem" checked={fullFormData.usoImagem} onChange={handleFullChange} className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500" />
                  <span className="text-sm text-slate-700">Autorizo o uso da minha imagem para divulgação do evento.</span>
                </label>
                
                <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-slate-50 transition">
                  <input type="checkbox" name="compartilhamento" checked={fullFormData.compartilhamento} onChange={handleFullChange} className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500" />
                  <span className="text-sm text-slate-700">Aceito compartilhar meus dados com patrocinadores para vagas.</span>
                </label>
              </div>
            </div>
          </section>

          <div className="pt-4 border-t border-slate-100 sticky bottom-0 bg-white pb-6">
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-xl font-bold text-lg shadow-xl shadow-indigo-100 transition-all active:scale-[0.98]"
            >
              {loading ? <Loader2 className="animate-spin" /> : <Save size={20} />}
              Salvar Cadastro Completo
            </button>
          </div>

        </form>
      </div>

    </div>
  );
}