<template>
  <div class="app">
    <AppHeader />

    <main class="main">
      <NuxtPage />
    </main>
  </div>
</template>

<style>
body {
  margin: 0;
  font-family: Arial, sans-serif;
  background: #f5f5f5;
  color: #111;
}

.app {
  min-height: 100vh;
}

.main {
  max-width: 1100px;
  margin: 0 auto;
  padding: 24px;
}
</style>