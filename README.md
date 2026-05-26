# Sistema de Escala de Trabalho - SaaS

Sistema completo para gerenciamento de escalas de trabalho com foco em turnos de sexta e sábado.

## Funcionalidades

- ✅ Login fake (admin/user)
- ✅ Calendário mensal interativo
- ✅ Geração automática de escala para sextas e sábados
- ✅ Troca manual de pessoas entre turnos
- ✅ Persistência de dados com localStorage
- ✅ Interface responsiva
- ✅ Estrutura enterprise com React Router e Context API

## Credenciais de Acesso

- **Admin**: admin@exemplo.com / admin123
- **User**: usuario@exemplo.com / user123

## Tecnologias

- React 18
- TypeScript
- Vite
- React Router DOM
- Context API
- date-fns
- CSS Modules

## Como executar

```bash
# Instalar dependências
npm install

# Executar em desenvolvimento
npm run dev

# Build para produção
npm run build

# Preview do build
npm run preview
```

📋 DOCUMENTAÇÃO COMPLETA DO SISTEMA DE ESCALA DE TRABALHO
🎯 VISÃO GERAL DO PROJETO
Sistema SaaS para gerenciamento de escalas de trabalho focado em turnos de sexta e sábado. Permite criação automática de grupos, trocas manuais, gerenciamento de funcionários e controle de incompatibilidades.

🏗️ ESTRUTURA DO PROJETO
text
schedule-system-saas/
├── src/
│ ├── components/ # Componentes reutilizáveis
│ │ ├── Calendar/ # Calendário mensal
│ │ ├── ScheduleGrid/ # Grid de escalas do dia
│ │ ├── EmployeeList/ # Lista de funcionários
│ │ ├── Header/ # Cabeçalho com logout
│ │ ├── LoginForm/ # Formulário de login
│ │ ├── Modal/ # Modal genérico
│ │ └── PrivateRoute/ # Rota protegida
│ ├── contexts/ # Context API
│ │ ├── AuthContext.tsx # Autenticação
│ │ └── ScheduleContext.tsx # Escalas e funcionários
│ ├── pages/ # Páginas da aplicação
│ │ ├── Login/ # Página de login
│ │ ├── Dashboard/ # Dashboard principal
│ │ ├── Schedule/ # Gerenciamento de escalas
│ │ ├── EmployeeList/ # Lista de funcionários
│ │ ├── EmployeeDetails/ # Detalhes do funcionário
│ │ └── Incompatibilities/ # Gerenciar incompatibilidades
│ ├── types/ # TypeScript interfaces
│ │ └── index.ts
│ ├── utils/ # Funções utilitárias
│ │ ├── scheduleGenerator.ts # Lógica de geração de escala
│ │ └── storage.ts # Gerenciamento localStorage
│ └── hooks/ # Custom hooks
│ ├── useAuth.ts
│ └── useSchedule.ts
🔐 AUTENTICAÇÃO (AuthContext)
Funcionalidades:
Login fake com dois perfis (admin/user)

Persistência de sessão no localStorage

Controle de permissões baseado em role

Credenciais:
javascript
Admin: admin@exemplo.com / admin123
User: usuario@exemplo.com / user123
Interface:
typescript
interface AuthContextType {
user: User | null;
isAuthenticated: boolean;
isAdmin: boolean;
login: (credentials: LoginCredentials) => Promise<boolean>;
logout: () => void;
}
👥 FUNCIONÁRIOS (ScheduleContext)
Estrutura do Funcionário:
typescript
interface Employee {
id: string;
name: string;
position: string;
email?: string;
phone?: string;
department?: string;
hireDate?: string;
shift?: 'day' | 'night' | 'rotating';
status?: 'active' | 'inactive' | 'vacation';
incompatibleWith?: string[]; // IDs dos funcionários incompatíveis
}
Funcionários Cadastrados:
ID Nome Cargo Incompatível com
1 Bruno Silva Garçom Nenhum
2 Samuel Santos Garçonete Thor Lima (id:5)
3 Amadeu Oliveira Cozinheiro Nenhum
4 Ana Costa Auxiliar Nenhum
5 Thor Lima Gerente Samuel Santos (id:2)
6 Fernanda Rocha Garçonete Nenhum
📅 CALENDÁRIO (Calendar Component)
Funcionalidades:
Navegação entre meses (anterior/próximo)

Destaque para dias de trabalho (Sextas e Sábados - fundo amarelo)

Dias não úteis mostram "—"

Clique no dia para ver escala detalhada

Admin tem botões extras:

🔄 Regenerar Escala do Mês

📋 Detalhes dos Grupos (Modal)

Lógica de Dias de Trabalho:
javascript
// getDay(): 0=Dom,1=Seg,2=Ter,3=Qua,4=Qui,5=Sex,6=Sáb
const isWorkDay = (date) => getDay(date) === 5 || getDay(date) === 6;
Modal de Detalhes:
Duas colunas: Grupos Formados + Sequência do Ciclo

Cards com hover effects

Scroll na sequência (quando muitos dias)

🎲 GERADOR DE ESCALA (scheduleGenerator.ts)
Algoritmo Principal:
Identificar dias de trabalho: Filtra apenas Sextas e Sábados

Carregar grupos do mês anterior: Se existir, rotaciona (último vira primeiro)

Criar novos grupos: Se não houver grupos anteriores

Respeitar incompatibilidades: Evita formar duplas bloqueadas

Distribuir por dia: Cada dia usa um grupo diferente (cíclico)

Funções Principais:
javascript
// Verifica compatibilidade entre dois funcionários
isCompatible(emp1, emp2)

// Cria grupos aleatórios respeitando incompatibilidades
createRandomGroups(employees)

// Rotaciona grupos para próximo mês
rotateGroups(groups)

// Gera escala completa do mês
generateInitialSchedule(employees, currentDate)
Exemplo de Saída (6 funcionários, 3 grupos):
text
Dia 01 (Sex) → Grupo 1: Bruno (dia) / Samuel (noite)
Dia 02 (Sáb) → Grupo 2: Amadeu (dia) / Ana (noite)
Dia 08 (Sex) → Grupo 3: Thor (dia) / Fernanda (noite)
Dia 09 (Sáb) → Grupo 1: Bruno (dia) / Samuel (noite)
... (repete ciclo)
🚫 SISTEMA DE INCOMPATIBILIDADES
Como Funciona:
Cadastro bilateral: adicionar uma vez cria nos dois sentidos

Gerador automático evita duplas bloqueadas

Interface dedicada para gerenciamento

Exemplo:
javascript
// Samuel Santos (id:2) não pode com Thor Lima (id:5)
{
id: "2",
name: "Samuel Santos",
incompatibleWith: ["5"]
}
{
id: "5",
name: "Thor Lima",
incompatibleWith: ["2"]
}
Página de Gerenciamento (/incompatibilities):
Select para escolher funcionário 1

Select para escolher funcionário 2

Botão "Adicionar" cria incompatibilidade bilateral

Lista mostra todos os pares bloqueados

Botão "Remover" elimina a restrição

📊 GRID DE ESCALA (ScheduleGrid Component)
Funcionalidades:
Visualização:

Mostra escala do dia selecionado

Exibe nome, cargo e turno (🌞 Dia / 🌙 Noite)

Cards com hover effects

Para Admin (edições):

🔄 Trocar Funcionário (select com todos disponíveis)

📝 Adicionar/Editar notas

⋮⋮ Arrastar para trocar com outro turno (drag & drop)

Validações:

Só permite edição se for dia de trabalho (Sexta/Sábado)

Mensagem clara quando não é dia de trabalho

Feedback visual para ações

🗄️ PERSISTÊNCIA (localStorage)
Chaves Utilizadas:
javascript
'schedules' // Todas as escalas
'user' // Dados do usuário logado
'groups_YYYY_MM' // Grupos do mês específico
'@schedule:employees' // Funcionários (se usado)
Funções de Storage:
javascript
saveScheduleToStorage(schedules)
loadScheduleFromStorage()

saveGroupsForMonth(year, month, groups)
loadPreviousMonthGroups(employees, year, month)
clearGroupsForMonth(year, month)
🎨 ESTILOS (CSS Modules)
Padrões de Design:
Cores Primárias: Gradiente roxo (#667eea → #764ba2)

Dias de Trabalho: Fundo amarelo (#fef3c7), borda laranja (#f59e0b)

Dias Não Úteis: Opacidade 0.7, fundo cinza claro

Cards: Sombra suave, hover com elevação

Responsivo: Breakpoints em 768px e 1024px

Arquivos CSS:
text
App.module.css # Estilos globais
Header.module.css # Cabeçalho
Calendar.module.css # Calendário + Modal
ScheduleGrid.module.css # Grid de escalas
EmployeeList.module.css # Lista de funcionários
LoginForm.module.css # Formulário de login
Modal.module.css # Modal genérico
EmployeeDetails.module.css # Detalhes do funcionário
Incompatibilities.module.css # Página de incompatibilidades
🧭 ROTAS (React Router)
Rota Componente Descrição
/login Login Página de autenticação
/ Dashboard Página inicial com cards
/schedule Schedule Gerenciamento de escalas
/employees EmployeeList Lista de funcionários
/EmployeeDetails/:id EmployeeDetails Detalhes do funcionário
/incompatibilities Incompatibilities Gerenciar duplas bloqueadas
🔧 PRINCIPAIS HOOKS
useAuth()
javascript
const { user, isAuthenticated, isAdmin, login, logout } = useAuth();
useSchedule()
javascript
const {
schedules, // Todas as escalas
employees, // Lista de funcionários
getSchedulesByDate, // Busca escala por data
getEmployeeById, // Busca funcionário por ID
swapEmployees, // Troca funcionários entre turnos
updateSchedule, // Atualiza escala
generateMonthlySchedule, // Regenera mês
updateEmployee, // Atualiza funcionário
updateEmployeeInSchedule // Troca funcionário em turno específico
} = useSchedule();
📝 FLUXOS PRINCIPAIS

1. Login e Autenticação
   text
   Usuário acessa /login → Preenche credenciais →
   AuthContext valida → Salva no localStorage →
   Redireciona para Dashboard
2. Gerar Escala do Mês
   text
   Admin clica "Regenerar" → Confirma ação →
   ScheduleGenerator executa → Cria grupos respeitando incompatibilidades →
   Salva no localStorage → Atualiza calendário
3. Trocar Funcionário Manualmente
   text
   Admin clica "Trocar Funcionário" →
   Select mostra outros funcionários →
   Escolhe novo → updateEmployeeInSchedule →
   Salva e atualiza UI
4. Gerenciar Incompatibilidades
   text
   Acessa /incompatibilities → Seleciona dois funcionários →
   Adiciona → Atualiza bilateralmente →
   Próxima regeneração respeita bloqueio
   🐛 DEBUG E LOGS
   Console Logs Importantes:
   javascript
   console.log("📋 Grupos do mês:"); // Mostra grupos formados
   console.log("⚠️ Incompatibilidade..."); // Alerta duplas bloqueadas
   console.log("✅ Total de turnos gerados"); // Confirmação
   Limpar Dados (para teste):
   javascript
   // No console do navegador
   localStorage.clear();
   location.reload();
   🚀 COMANDOS PARA EXECUTAR
   bash

# Instalar dependências

npm install

# Rodar desenvolvimento

npm run dev

# Build para produção

npm run build

# Preview do build

npm run preview
✅ RESUMO DAS FUNCIONALIDADES
Funcionalidade Status Descrição
Login fake ✅ Admin e usuário comum
Calendário mensal ✅ Navegação entre meses
Escala apenas Sex/Sáb ✅ Filtra dias corretamente
Grupos de 2 funcionários ✅ Distribuição automática
Rotação mensal de grupos ✅ Evita repetição
Troca manual drag & drop ✅ Admin pode reorganizar
Edição de notas ✅ Observações por turno
Incompatibilidades ✅ Bloqueia duplas específicas
Modal com detalhes ✅ Visualiza grupos e sequência
Persistência localStorage ✅ Salva todos os dados
Responsivo ✅ Desktop e mobile
TypeScript ✅ Tipagem completa
🎯 PRÓXIMOS PASSOS (Se necessário)
Backend real - Substituir localStorage por API

Notificações - Alertas para trocas de escala

Exportar relatórios - PDF/Excel das escalas

Dashboard com gráficos - Estatísticas de presença

Sistema de aprovação - Pedidos de troca entre funcionários

Documentação gerada em: 19/05/2026
Versão do projeto: 1.0.0
Stack: React + Vite + TypeScript + date-fns

{/_ <p>Admin: admin@exemplo.com / admin123</p> _/}
