# NEXA IA — MVP

Este projeto é um **MVP funcional de partida**, não uma plataforma pronta para venda em escala. Inclui cadastro/login, área do cliente, geração de HTML por IA, publicação em rota pública, criação de links InfinitePay e confirmação de pagamento via `payment_check`.

## Antes de publicar
1. Crie um repositório privado no GitHub e envie os arquivos.
2. No Render, crie um Web Service a partir do repositório. `render.yaml` já contém as configurações iniciais.
3. Configure as variáveis:
   - `SITE_URL`: URL HTTPS final do Render.
   - `INFINITEPAY_HANDLE`: sua InfiniteTag sem `$`.
   - `OPENAI_API_KEY`: chave da API OpenAI. Nunca coloque no HTML.
   - `SESSION_SECRET`: segredo longo e aleatório.
   - `ADMIN_EMAIL` e `ADMIN_PASSWORD`: credenciais administrativas fortes.
4. Faça o deploy e teste cadastro, geração de site e checkout.

## Rodar localmente
- Instale Node.js 20 ou superior.
- `npm install`
- Copie `.env.example` para `.env` e preencha as variáveis.
- `npm start`

## InfinitePay
O servidor cria checkout em `POST https://api.checkout.infinitepay.io/links`. O valor é enviado em centavos. O webhook não libera acesso sozinho: o servidor consulta `/payment_check` antes de marcar o pedido como pago. Os pagamentos vão para a conta identificada pela InfiniteTag configurada. Não compartilhe sua API Key ou senha.

**Importante:** a InfinitePay Checkout Integrado documenta links de pagamento avulsos, não cobrança recorrente automática. Por isso os preços deste MVP são apresentados como pagamento único, e não como mensalidade. Confirme os termos, taxas e condições comerciais da sua conta.

## Limitações que precisam ser resolvidas antes de cobrar clientes
- O webhook precisa de endurecimento adicional: deduplicação, logs, monitoramento e validação completa de eventos/valores.
- A sessão usa o armazenamento padrão do Express; para produção, substitua por armazenamento persistente de sessão.
- Não há editor visual drag-and-drop, domínio próprio por cliente, gestão de assinaturas, recuperação de senha, e-mail transacional, política de privacidade, termos, suporte administrativo completo ou limites de uso por plano.
- O HTML gerado é uma primeira versão; implemente isolamento/sandbox e revisão de segurança antes de permitir conteúdo arbitrário em produção.
- O endpoint administrativo de exemplo deve ser substituído por autenticação administrativa real antes de uso público.

## Planos
Os preços R$ 59,90 / R$ 99,90 / R$ 129,90 estão configurados como pagamentos únicos. Ajuste nomes, benefícios e limites antes de anunciar.

## Idiomas
A interface pública possui seletor Português / English no cabeçalho e memoriza a preferência no navegador. Conteúdo criado pelos clientes e textos gerados pela IA permanecem no idioma escolhido pelo próprio cliente; o prompt pode ser escrito no idioma desejado.
