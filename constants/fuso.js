export const FUSO_HORARIO = 'America/Sao_Paulo';

// O servidor roda em UTC: sem converter para o fuso de Brasília, datas e horas ficariam erradas à noite.
export const AGORA_NO_BRASIL = `(NOW() AT TIME ZONE '${FUSO_HORARIO}')`;
export const HOJE_NO_BRASIL = `${AGORA_NO_BRASIL}::date`;
export const HORA_NO_BRASIL = `${AGORA_NO_BRASIL}::time(0)`;
