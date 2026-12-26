/** Los ids llegan de la URL o del navegador: solo se usan si son un ObjectId. */
export const esId = (valor: string) => /^[0-9a-f]{24}$/i.test(valor);
