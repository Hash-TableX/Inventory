fetch("http://127.0.0.1:3000/reservations/cmp3w3fc40000s6z9h8xxpug7")
  .then(res => res.text())
  .then(text => console.log(text.substring(0, 1000) + "..."))
  .catch(console.error);
