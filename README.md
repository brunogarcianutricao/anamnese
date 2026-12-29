# Anamnese Nutricional

App web (PWA) de anamnese nutricional para consulta ambulatorial. O endereço principal abre uma tela inicial para escolher a ficha: criança, adulto ou idoso, cada uma com a sua cor. Todas seguem o mesmo padrão (abas, perguntas de apoio, recordatório de 24 h calculado pela TACO 4ª ed. e pela TBCA 7.3, orientações, resumo e PDF), e as fichas do adulto e do idoso têm abas de doenças (com pré-avaliação e sugestões), medicamentos (com interações com a alimentação) e exames (com classificação e TFG estimada).

| Ficha | Endereço | Conteúdo |
|---|---|---|
| Idoso (60 anos ou mais) | [/anamnese/idoso/](https://brunogarcianutricao.github.io/anamnese/idoso/) | Antropometria, MNA, GLIM, SARC-CalF, EAT-10, marcadores Sisvan, necessidades (BRASPEN/ESPEN) |
| Criança (0 a 9 anos) | [/anamnese/crianca/](https://brunogarcianutricao.github.io/anamnese/crianca/) | Escores-z da OMS (2006 e 2007) com classificação SISVAN, idade corrigida, aleitamento e introdução alimentar, marcadores Sisvan por idade (menos de 6 meses, 6 a 23 meses, 2 anos ou mais), comportamento alimentar, telas e sono, Roma IV, EER e proteína pelas DRI, Holliday-Segar |
| Adulto (20 a 59 anos) | [/anamnese/adulto/](https://brunogarcianutricao.github.io/anamnese/adulto/) | IMC, cintura, cintura/quadril, cintura/estatura, panturrilha, MUST, GLIM, pressão, glicemia, FINDRISC, estilo de vida, Mifflin-St Jeor e EER, ajuste para perda ou ganho de peso |

- Tela inicial: [brunogarcianutricao.github.io/anamnese](https://brunogarcianutricao.github.io/anamnese/). Instalado no celular, é um app só, com as três fichas.
- Funcionam offline depois do primeiro acesso.
- O botão "Gerar PDF" salva o resumo da consulta em PDF.
- A aba "Plano alimentar" (`plano.js`) aceita fala ou texto, separa os alimentos por refeição e calcula energia e nutrientes.
- Os dados preenchidos ficam salvos apenas no aparelho (localStorage), separados por ficha. O app não os envia a servidores. A exceção é o botão de áudio: a voz é transcrita pelo serviço do navegador ou do aparelho (Apple ou Google) e pode passar pela internet.

As tabelas LMS da OMS usadas na ficha da criança vêm dos pacotes oficiais [anthro](https://github.com/WorldHealthOrganization/anthro) e [anthroplus](https://github.com/WorldHealthOrganization/anthroplus).

Ferramentas de apoio: não substituem o julgamento clínico.

Fontes do recordatório: TACO – Tabela Brasileira de Composição de Alimentos, 4ª ed., NEPA/Unicamp, 2011. TBCA – Tabela Brasileira de Composição de Alimentos, Universidade de São Paulo (USP), Food Research Center (FoRC), versão 7.3, São Paulo, 2025 (www.fcf.usp.br/tbca), em `tbca.js`.
