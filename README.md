# Anamnese Nutricional

Apps web (PWA) de anamnese nutricional para consulta ambulatorial, no mesmo padrão visual e de uso (abas, perguntas de apoio, recordatório de 24 h calculado pela TACO 4ª ed., orientações, resumo e PDF).

| Ficha | Endereço | Conteúdo |
|---|---|---|
| Idoso (60 anos ou mais) | [/anamnese/](https://brunogarcianutricao.github.io/anamnese/) | Antropometria, MNA, GLIM, SARC-CalF, EAT-10, marcadores Sisvan, necessidades (BRASPEN/ESPEN) |
| Criança (0 a 9 anos) | [/anamnese/crianca/](https://brunogarcianutricao.github.io/anamnese/crianca/) | Escores-z da OMS (2006 e 2007) com classificação SISVAN, idade corrigida, aleitamento e introdução alimentar, marcadores Sisvan por idade (menos de 6 meses, 6 a 23 meses, 2 anos ou mais), comportamento alimentar, telas e sono, Roma IV, EER e proteína pelas DRI, Holliday-Segar |
| Adulto (20 a 59 anos) | [/anamnese/adulto/](https://brunogarcianutricao.github.io/anamnese/adulto/) | IMC, cintura, cintura/quadril, cintura/estatura, panturrilha, MUST, GLIM, pressão, glicemia, FINDRISC, estilo de vida, Mifflin-St Jeor e EER, ajuste para perda ou ganho de peso |

- Funcionam no navegador e podem ser instaladas na tela inicial do celular, cada uma como um app separado.
- Funcionam offline depois do primeiro acesso.
- O botão "Gerar PDF" salva o resumo da consulta em PDF.
- Os dados preenchidos ficam salvos apenas no aparelho (localStorage), separados por ficha. Nada é enviado a servidores.

As tabelas LMS da OMS usadas na ficha da criança vêm dos pacotes oficiais [anthro](https://github.com/WorldHealthOrganization/anthro) e [anthroplus](https://github.com/WorldHealthOrganization/anthroplus).

Ferramentas de apoio: não substituem o julgamento clínico.
