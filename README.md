# EstudoDEV – Plataforma integrada de estudos para concursos

EstudoDEV é uma plataforma fullstack pensada para concurseiros que desejam planejar, executar e analisar seus estudos em um único ambiente. O backend é construído com **Django 5** e **Django REST Framework** utilizando autenticação JWT, enquanto o frontend usa **React + Vite**, **Tailwind CSS**, **Zustand**, **Framer Motion** e **Recharts**.

## 🚀 Principais recursos

- **Dashboard inteligente** com métricas semanais, linha do tempo de sessões, destaques do caderno de erros e revisões programadas.
- **Planejamento semanal** com blocos de estudo customizados, arranjo por dia e monitoramento de metas por disciplina.
- **Gerenciamento de edital** com disciplinas, tópicos, progresso e checklist.
- **Caderno de erros** completo com prioridades, filtros e sugestão automática de revisão.
- **Revisões inteligentes** baseadas em espaçamento (2, 7 e 15 dias por padrão) e notificações.
- **Cronômetro/Pomodoro** com registro automático de sessões no histórico.
- **Histórico exportável** em CSV e PDF.
- **Simulados** com estatísticas, média de notas e taxa de acertos.
- **Flashcards** com modo de revisão gamificado e destaque de cartas.
- **Configurações avançadas** de perfil, preferências de estudo, notificações e tema (claro/escuro/sistema).

## 🧱 Estrutura do projeto

```
plataforma-estudos/
├── backend/               # Projeto Django + DRF
│   ├── estudodev/         # Configurações do projeto
│   └── study/             # App principal com models, serializers e views
├── frontend/              # Aplicação React/Vite/Tailwind
│   └── src/
│       ├── components/    # UI compartilhada (Dashboard, Pomodoro, etc.)
│       ├── pages/         # Páginas do router (Dashboard, Planejamento, ...)
│       ├── store/         # Zustand stores (auth e dados)
│       └── utils/         # Cliente de API, helpers
├── start_estudodev.sh     # Script auxiliar de setup (opcional)
└── README.md
```

## ⚙️ Pré-requisitos

- Python 3.11+
- Node.js 18+
- npm ou pnpm/yarn

## 🛠️ Configuração do backend (Django)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser  # Crie um usuário para acessar o sistema
python manage.py runserver
```

A API ficará disponível em `http://127.0.0.1:8000`. Endpoints principais:

- `POST /api/token/` e `POST /api/token/refresh/` – autenticação JWT
- `GET/POST /api/disciplines/`, `/api/topics/`, `/api/study_sessions/`, `/api/simulations/`, `/api/errors/`, `/api/revisions/`, `/api/flashcards/`
- `GET/PUT/PATCH /api/profile/` – perfil do usuário
- `GET /api/dashboard/` – resumo inteligente de estudo
- `GET /api/history/export/csv/` e `/api/history/export/pdf/` – exportação

## 🖥️ Configuração do frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

A aplicação React será iniciada em `http://localhost:5173` com proxy automático para o backend (`/api`). Faça login utilizando o usuário criado no backend para acessar todas as funcionalidades.

## 📊 Tecnologias e bibliotecas

- **Backend:** Django 5, Django REST Framework, SimpleJWT, django-filter, pandas, fpdf2
- **Frontend:** React 18, Vite, Tailwind CSS, Zustand, React Router, Framer Motion, Recharts, Lucide Icons
- **Extras:** Exportação CSV/PDF, armazenamento local para planejamento, Pomodoro com registro automático

## 🔐 Autenticação

A autenticação utiliza JWT (access + refresh). Após o login, o token é armazenado no Zustand (com persistência em `localStorage`). As requisições subsequentes enviam automaticamente o header `Authorization: Bearer <token>`.

## 📄 Scripts úteis

- `start_estudodev.sh`: configura virtualenv, instala dependências do backend e frontend e executa as migrações iniciais.

## ✅ Testes

O app `study` possui testes básicos de modelo (`StudyModelsTestCase`) garantindo o agendamento automático de revisões e sugestão de revisões a partir do caderno de erros. Execute com:

```bash
cd backend
python manage.py test study
```

## 🗺️ Próximos passos sugeridos

- Implementar drag & drop real no planejamento utilizando `@dnd-kit` ou similar.
- Conectar as notificações a um serviço de push ou e-mail.
- Adicionar modos offline/offline-first com Service Workers.
- Provisionar infraestrutura Docker/Compose para deploy simplificado.

## 📄 Licença

Projeto de demonstração para a criação da plataforma EstudoDEV. Ajuste, evolua e personalize conforme as necessidades do seu concurso! Boa jornada e bons estudos. 💪
