// Recebe o intervalo em ms e avisa a página a cada volta.
onmessage = (e) => setInterval(() => postMessage(0), e.data);
