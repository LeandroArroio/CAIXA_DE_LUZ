# [Caixa de luz]

> [Um objeto que deteta a presença da mão na cena com um sensor RCWL-0516 e, assim que esta sai, dispara automaticamente uma fotografia através de uma câmara externa ligada ao index(chrome), guardando-a diretamente no computador.]

![Fotografia principal do protótipo](media/foto-principal.jpg)

**Dupla:** [Leandro_Arroio] · [André_Alves]\
**Turma:** [TJ]
**Design de Inovação · Exercício Final de Computação Física · ESELx 2026/27**

---

## a) Conceito / Motivação

![Canvas do projeto](media/canvas.png)

Este objeto surge para facilitar o trabalho de stop motion dentro de uma caixa, eliminando a necessidade de pegar no telemóvel ou disparar fotografias manualmente frame a frame — um processo que facilmente perde ritmo e consistência quando estamos a mexer na cena. Foi pensado para quem faz stop motion e precisa de concentrar toda a atenção no movimento das peças, sem quebras constantes para acionar a câmara.

A intenção é tornar o processo mais leve, contínuo e natural, provocando uma sensação de fluidez e liberdade de gesto: enquanto a mão está lá dentro a ajustar a cena, o sistema mantém-se em silêncio e não dispara; assim que a mão sai, o sensor dá o sinal e a câmara externa ligada ao index capta a fotografia e faz o download automaticamente para o computador.

*nota: é preferível abrir o index pelo explorador de ficheiros, na pasta camera, tem lá o link do chrome para poder usar a camera, e também para aquilo tirar fotografias sempre que a led apaga é preciso ativar uma definição que aparece segundos depois para permitir as transferencias automáticas.

---

## b) Referências

- **[Produto Luz](https://www.frequenciamais.pt/product/caixa-de-luz-para-fotografia-e-video-box-foto-produto-luz-e-fundos-20x20)** 

— [Inicialmente tinhamos o conceito de caixa de luz só que acabou por não ter luz e apenas ser algo que detetasse a nossa mão e depois tirava fotografia sozinho ao tirar a mão, ou seja, algo mais simples.]

![Referência visual](media/referencia-01.jpg)

---

## c) Inputs / Outputs

### Componentes

| Componente | Quantidade | Função no projeto | Input / Output |
|------------|-----------:|-------------------|----------------|
| Arduino UNO | [1] | Microcontrolador (MCU) | — |
| Base Shield | [1] | Facilita ligações modulares aos pinos digitais e alimentação | — |
| Sensor de movimento RCWL-0516 | [1] | Deteta movimento na zona da caixa de luz | Input |
| LED | [1] | Indica visualmente quando há movimento detetado | Output |
| Webcam externa | [1] | Capta o enquadramento da cena no computador | Input |
| Fios e cabo USB | — | Alimentação (5V/GND), sinal digital e comunicação série | — |

---

### Ligação ao computador (se existir)

[Apagar esta secção se o projeto não usar o computador.]

| Sentido | O que circula pela porta série | Exemplo |
|---------|--------------------------------|---------|
| Computador → Arduino (input) | Não há controlo inverso ativo no código atual | — |
| Arduino → Computador (output) | Mensagens de estado e comando enviadas com `Serial.println()` a 9600 baud | `"Motion detected!"`, `"Motion stopped!"`, `"SNAP"` |

- **Sketch p5.js:** [[link para o repositório](https://github.com/LeandroArroio/CAIXA_DE_LUZ)]

- **GitHub Pages:** [[link para a página](https://leandroarroio.github.io/CAIXA_DE_LUZ/)]

---

## Esquema do circuito

![Esquema do circuito](media/esquema.png)

| Pino do Arduino | Ligado a |
|-----------------|----------|
| `D8` | Sinal `OUT` do sensor RCWL-0516 |
| `D4` | LED indicador |
| `5V` / `GND` | Alimentação (`VIN` e `GND` do RCWL-0516 / Base Shield) |

---

## d) MCU + Algoritmo

### Como funciona

No `setup()`, o pino `D4` é configurado como `OUTPUT` (LED), o pino `D8` como `INPUT` (sensor RCWL-0516) e a comunicação série é iniciada a `9600` baud.

No `loop()`, o Arduino lê continuamente o sinal digital do sensor. Quando a mão entra na cena e o sensor passa a `HIGH`, o LED acende e, na transição de `LOW` para `HIGH`, o Arduino envia `"Motion detected!"` pela porta série. Quando a mão sai e o sensor volta a `LOW`, o LED apaga e, na transição de `HIGH` para `LOW`, o Arduino envia `"Motion stopped!"` seguido de `"SNAP"`.

Do lado do computador, o ficheiro `camera/sketch.js` (aberto no Chrome ou Edge através de `camera/index.html`) lê a porta série via Web Serial API a `9600` baud. Assim que recebe `"SNAP"`, o `sketch.js` capta o frame atual da câmara externa com `saveCanvas(...)` e faz o download automático da fotografia em `.jpg` para a pasta *Downloads*, com um intervalo mínimo de 1 segundo (`1000 ms`) para evitar capturas duplicadas.

'''text:

IF sensor_reading == HIGH
THEN
    turn LED ON (D4)
    IF previous_state == LOW
        send "Motion detected!"
        previous_state = HIGH
ELSE
    turn LED OFF (D4)
    IF previous_state == HIGH
        send "Motion stopped!"
        send "SNAP"
        previous_state = LOW

---

### Calibração

O sensor **RCWL-0516** devolve um sinal digital (`HIGH` ou `LOW`), pelo que não existe limiar analógico nem calibração de valores no `src/main.cpp`. A afinação do sistema foi feita na transição de estado do sensor, na velocidade da porta série (`9600` baud) e no *debounce* temporal no `camera/sketch.js` (`1000 ms` entre capturas para evitar fotos duplicadas).

| Situação | Estado / Valor lido |
|----------|--------------------:|
| Sem movimento / mão fora da cena | `LOW` |
| Movimento / mão a ajustar a cena | `HIGH` |
| **Critério de disparo / afinação** | **Transição `HIGH` → `LOW` (`SNAP` a `9600` baud) + cooldown de `1000 ms` no `sketch.js`** |

---

### Código

O código está em [`src/main.cpp`](src/main.cpp) (projeto PlatformIO) e está comentado.

---

## e) Referências técnicas

- **[Arduino-Rcwl-0516](https://randomnerdtutorials.com/arduino-rcwl-0516/)** 

— [utilzamos o código base do RCWL-o516 deste site e a partir deste alteramos partes para adaptar ao nosso trabalho]  

---

## Registo do protótipo

![Protótipo em uso](media/prototipo-01.jpg)

**Vídeo:** (https://youtu.be/g5uGwi2hKhA?si=v8qnIxg2SguE1NUD)

---

## Processo

- **Iteração 1:** Inicialmente foi bastante complicado ter a ideia para o projeto, mas como nós temos o mesmo conceito (stopmotion), acabou por facilitar um pouco e acabamos por arranjar uma solução com o professor. E também não estava a conseguir mexer no platformIO por bugs da internet, etc.

- **Iteração 2:** Tentativa inicial de guardar fotografias diretamente na pasta do projeto através de um servidor local em Node.js (`server.js`), o que acabou por trazer bloqueios de ambiente (`PATH`, PowerShell e execução no terminal) e complexidade desnecessária para o objetivo.

- **Iteração 3:** Simplificação do fluxo para `camera/index.html` e `camera/sketch.js` (p5.js + Web Serial API a `9600` baud), mantendo o firmware em `src/main.cpp` inalterado, eliminando o `server.js` e passando as fotos a descarregar automaticamente para a pasta *Downloads* com `saveCanvas(...)`.

- **Iteração 4:** Ajustes práticos na montagem e na leitura visual — seleção da câmara externa, ligação à porta série do Arduino (`COM7`), aumento do tamanho do *canvas* e introdução de um *debounce* de `1000 ms` no `sketch.js` para evitar capturas duplicadas ao retirar a mão.

---

## Uso de IA

Foi utilizada IA (Gemini) como apoio na simplificação do fluxo web (`camera/index.html` e `camera/sketch.js` com Web Serial API e `saveCanvas`), no diagnóstico de dificuldades de ambiente e ligação série, na adaptação do tamanho do *canvas* e na redação e estruturação de secções deste relatório. O firmware em `src/main.cpp`, a montagem física com o Arduino UNO, o sensor RCWL-0516, o LED no pino `D4` e a validação final do protótipo foram realizados e testados pela dupla. 

---

## Como reproduzir este projeto

1. Clonar o repositório e abri-lo no VS Code com a extensão **PlatformIO** (**PIO Home → Projects → Add Existing**).

2. Montar o circuito segundo o [esquema](#esquema-do-circuito): sensor **RCWL-0516** em `D8` (com `5V` e `GND`), **LED** em `D4` e **webcam externa** ligada ao computador.

3. Ligar o Arduino UNO por USB, fazer **Upload** do `src/main.cpp` e **fechar o Serial Monitor** para não bloquear a porta série.

4. Abrir `camera/index.html` no **Chrome** ou **Edge**, permitir o acesso à câmara e selecionar a câmara externa no menu.

5. Clicar em **Connect Arduino (Serial)**, escolher a porta `COM` do Arduino (`9600` baud) e testar: ao passar a mão o LED acende e, quando o movimento cessa (`"SNAP"`), a foto é descarregada automaticamente em `.jpg` para a pasta **Downloads**.

Guia completo: [Computação Física com Arduino](https://hacktoimprove.com/classes/Recursos/ComputacaoFisicaArduino/)

