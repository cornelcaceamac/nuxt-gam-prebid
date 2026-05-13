<template>
  <header class="header">
    <div class="inner">
      <NuxtLink to="/" class="logo">Nuxt Ads Demo</NuxtLink>
      <NuxtLink to="/?_aui_consent_management=1">
        Manage consent
      </NuxtLink>

      <nav class="nav">
        <NuxtLink to="/">Home</NuxtLink>
        <NuxtLink to="/article">Article</NuxtLink>
        <NuxtLink to="/category">Category</NuxtLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.header {
  background: #111;
  color: #fff;
}

.inner {
  max-width: 1100px;
  margin: 0 auto;
  padding: 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  color: #fff;
  font-weight: 700;
  text-decoration: none;
}

.nav {
  display: flex;
  gap: 16px;
}

.nav a {
  color: #ddd;
  text-decoration: none;
}

.nav a.router-link-active {
  color: #fff;
  font-weight: 700;
}
</style>