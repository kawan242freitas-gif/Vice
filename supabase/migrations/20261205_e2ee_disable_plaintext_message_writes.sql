-- O cliente passou a usar o OpenE2EE Signal Protocol Relay. As tabelas antigas
-- permanecem sem remoção para permitir auditoria/migração, mas não aceitam novos
-- writes do cliente e não fazem mais parte do transporte de mensagens.
revoke all on table public.messages, public.direct_messages from anon, authenticated;
revoke all on table public.message_reactions, public.message_poll_options, public.message_poll_votes, public.message_pins from anon, authenticated;

