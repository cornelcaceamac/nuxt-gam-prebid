<template>
  <section>
    <h1>Category Page</h1>

    <p>
      Pagina de categorie pentru testarea route changes + cleanup GAM.
    </p>

    <GamSlot slot-key="box1" background="green" />

    <div class="grid">
      <article class="card">Article card 1</article>
      <article class="card">Article card 2</article>
      <article class="card">Article card 3</article>
    </div>

  </section>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}

.card {
  background: #fff;
  padding: 24px;
  border-radius: 8px;
}
</style>