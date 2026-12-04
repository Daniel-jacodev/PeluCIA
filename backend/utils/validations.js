export function validarIdNumerico(id, nomeEntidade) {
  const idNumerico = Number(id);

  if (!Number.isInteger(idNumerico) || idNumerico <= 0 || idNumerico > 2147483647) {
    throw { status: 400, message: `ID de ${nomeEntidade} inválido.` };
  }

  return idNumerico;
}

export function validarDataCalendario(data) {
  if (typeof data !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:T|$)/.test(data) || !Number.isFinite(Date.parse(data))) {
    throw { status: 400, message: 'Data inválida.' };
  }

  const dia = data.slice(0, 10);
  const calendario = new Date(dia);
  if (dia.startsWith('0000') || !Number.isFinite(calendario.getTime()) || calendario.toISOString().slice(0, 10) !== dia) {
    throw { status: 400, message: 'Data inválida.' };
  }
  return dia;
}
