export const bus = new EventTarget()
export const send = (event, detail) =>
  bus.dispatchEvent(new CustomEvent(event, { detail }))
