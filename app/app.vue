<template>
    <div>
        <NuxtRouteAnnouncer />
        <header>
            <h1 style="margin: 0">Polarstern Energie</h1>
        </header>
        <NuxtPage />
    </div>
</template>

<script setup lang="ts">
</script>

<style>
html { font-family: "Helvetica LT W01", Helvetica, Arial, Lucida Grande, sans-serif; }
body {  color: #ffffff; margin: 0; background-color: #142828; }

header {
    background: #142828;
    color: white;
    padding: 2rem;
}

main {
    padding: 0 2rem;
}
</style>
