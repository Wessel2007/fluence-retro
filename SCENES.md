# Registro de cenários por vídeo

Regra: cada vídeo novo precisa de pelo menos 2 cenários inéditos e no máximo 1/3 das cenas repetindo cenários do vídeo anterior.

## 01 — Teste WhiteLine Fluence (12 s) — `FluenceRetro`
- Plataforma giratória, fundo roxo escuro (abertura e fim)
- Estrada de dia com árvores, câmera de perseguição
- UI: caixa de diálogo estilo RPG azul

## 02 — 5 erros que castigam o CVT (77 s) — `CincoErros`
- Plataforma giratória roxa (abertura)
- Subida de dia, câmera lateral (erro 1)
- Semáforo + arrancada com linhas de velocidade, dia (erro 2)
- Ré na estrada + seletor P R N D (erro 3)
- Carretinha e caixas, dia, câmera 3/4 traseira (erro 4)
- Garagem escura com luz vermelha pulsando (erro 5)
- Estrada ao pôr do sol (encerramento)
- Paleta: céu azul de dia, roxo escuro, laranja no fim. Caixas azuis/verdes com borda branca.
- Avatares: susto, apontando, braços cruzados, busto, joinha

## 03 — CVT Monitor: o que o painel não te mostra (81 s) — `CvtMonitor`
- Cidade com prédios low-poly, congestionamento ao meio-dia, céu amarelado e calor subindo (gancho) — novo (`CityStreet mood="noon"`, `TrafficCar`)
- Câmbio CVT aberto: polias variáveis + correia, óleo mudando de ciano para vermelho (problema) — novo (`CvtCutaway`)
- Console central do Fluence: rádio, tampinha abrindo, scanner ELM327 entrando na porta OBD (solução) — novo (`Console`)
- Serra com montanhas e guard-rail ao entardecer, câmera de perseguição (demonstração) — novo (`Mountains`)
- Estrada à noite com fachos de farol (extras) — novo (`Beams`)
- Estacionamento de manhã com vagas pintadas, câmera orbitando do alto (compatibilidade) — novo (`ParkingLot`)
- Cidade à noite com janelas acesas e carros na contramão (CTA) — `CityStreet mood="night"`
- Prints reais do app (modo demonstração) num celular em pixel, com selo "PRINT DO APP / MODO DEMONSTRAÇÃO"
- Paleta: amarelo-calor, azul-petróleo escuro, laranja de entardecer, azul-noite, azul-claro de manhã. Caixas vermelhas/âmbar/verdes para as faixas de temperatura
- Avatares: susto, apontando, braços cruzados, joinha
- Carro: Fluence revisado (faróis grandes, máscara preta com losango, DRL de LED, lanternas que entram na lateral, difusor e ponteira à esquerda)

## 04 — Como instalar e usar o CVT Monitor (117 s) — `CvtTutorial`
- Garagem de casa de manhã, portão subindo, carro de frente (gancho) — novo (`HomeGarage mood="morning"`)
- Bancada com pegboard de dia, celular e scanner ELM327 3D girando (o que precisa) — novo (`Workbench mood="day"`, `Phone3D`, `Scanner3D`)
- Posto de gasolina à noite, câmera orbitando (passo 1) — novo (`GasStation mood="night"`)
- Posto de gasolina ao amanhecer, carro saindo, câmera lateral (passo 2) — `GasStation mood="dawn"`
- Console do Fluence de dia, luz quente, câmera mais aberta (passo 3) — repete `Console` do vídeo 03 com variação (1 de 9 cenas)
- Cockpit à noite: painel acendendo, volante, estrada pelo para-brisa (passo 4) — novo (`Cockpit`)
- Estrada com chuva no fim de tarde (passo 5) — `Road`/`Trees` + chuva em pixel (novo)
- Bancada à noite com luminária (dica de bateria) — `Workbench mood="lamp"`
- Garagem à noite, portão aberto (CTA) — `HomeGarage mood="night"`
- UI nova: celular ilustrado em pixel com mão tocando nos botões (`src/phone.tsx`) + checklist que vai ticando; print real do Painel só no passo 5
- Paleta: azul-céu de manhã, bege de oficina, azul-noite com neon, rosa-alaranjado de amanhecer, cinza-azulado de chuva, marrom de luminária
- Avatares: busto, apontando, braços cruzados, susto, joinha
- Área segura nova: textos entre y=300 e y=1450, longe do trilho direito (x>940). `Header` agora fica em y=300 (era 170 e cortava no TikTok/Reels); constante `SAFE` em `src/ui.tsx`
