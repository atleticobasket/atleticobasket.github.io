/* Patrocinadores da app. Este ficheiro é só nosso: a recolha automática não lhe toca.
   Para pôr um patrocinador, acrescentar uma linha à lista, por exemplo:
   {nome: 'Nome da marca', img: 'img/patrocinios/marca.png', url: 'https://marca.pt', frase: 'Uma linha curta', ate: '2027-06-30'}
   - img: logótipo quadrado ou faixa (PNG ou JPG) guardado em app/img/patrocinios/
   - ate: opcional; depois desse dia o patrocinador deixa de aparecer sozinho
   - com mais de um patrocinador, a app vai alternando entre eles
   contacto: email ou link para onde vai o botão «Saber mais» do espaço vazio (vazio = sem botão)
   mostrarVazio: true mostra o convite «espaço disponível» enquanto não houver patrocinador */
window.PATROCINIOS = {
  contacto: '',
  mostrarVazio: true,
  lista: []
};
