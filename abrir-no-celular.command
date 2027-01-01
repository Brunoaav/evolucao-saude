#!/bin/bash
# Dê dois cliques neste arquivo para abrir o app no celular ou iPad.
# Deixe esta janela aberta enquanto estiver usando pelo navegador.

cd "$(dirname "$0")" || exit 1

# Procura uma porta livre, caso a 8080 já esteja ocupada por outra coisa.
PORTA=""
for tentativa in 8080 8081 8082 8090 9000; do
  if ! lsof -nP -iTCP:"$tentativa" -sTCP:LISTEN >/dev/null 2>&1; then
    PORTA="$tentativa"
    break
  fi
done

clear
echo ""
echo "  ┌────────────────────────────────────────────┐"
echo "  │           MINHA EVOLUÇÃO                   │"
echo "  └────────────────────────────────────────────┘"
echo ""

if [ -z "$PORTA" ]; then
  echo "  ⚠️  Todas as portas testadas estão ocupadas."
  echo "     Reinicie o Mac e tente de novo."
  echo ""
  echo "  Aperte qualquer tecla para fechar."
  read -r -n 1
  exit 1
fi

IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null)

if [ -z "$IP" ]; then
  echo "  ⚠️  O Mac não está no Wi-Fi. Conecte e rode de novo."
  echo ""
  echo "     Só neste computador:  http://localhost:$PORTA"
else
  echo "  NO CELULAR OU IPAD, digite na barra de endereço do navegador:"
  echo ""
  echo "      http://$IP:$PORTA"
  echo ""
  echo "  (o aparelho precisa estar no mesmo Wi-Fi do Mac)"
  echo ""
  echo "  ─────────────────────────────────────────────"
  echo "  Neste computador:  http://localhost:$PORTA"
fi

echo ""
echo "  Para instalar como app de verdade (ícone na tela):"
echo "    • iPhone/iPad — Safari > Compartilhar > Adicionar à Tela de Início"
echo "    • Android — Chrome > menu ⋮ > Instalar aplicativo"
echo ""
echo "  Para desligar: feche esta janela ou aperte Ctrl+C."
echo "  ─────────────────────────────────────────────"
echo ""

# Abre no navegador do Mac também, para você conferir que está no ar.
( sleep 1; open "http://localhost:$PORTA" ) &

python3 -m http.server "$PORTA"
