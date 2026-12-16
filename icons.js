const paths={
star:'M12 2 15 8.3 22 9.3 17 14.2 18.2 21.3 12 17.9 5.8 21.3 7 14.2 2 9.3 9 8.3Z',
down:'M6 9 12 15 18 9',x:'M5 5 19 19M5 19 19 5',plus:'M5 12H19M12 5V19',minus:'M5 12H19',
search:'M18 10.5A7.5 7.5 0 1 1 3 10.5 7.5 7.5 0 1 1 18 10.5ZM16 16l5 5',
bag:'M4.6 7h14.8l1.2 12a2.1 2.1 0 0 1-2.2 2.2H5.6A2.1 2.1 0 0 1 3.4 19L4.6 7ZM8.5 10V6a3.5 3.5 0 1 1 7 0v4',
heart:'M12 21S2 15.1 2 8.6C2 3.3 8.6 1.4 12 6.4 15.4 1.4 22 3.3 22 8.6 22 15.1 12 21 12 21Z',
user:'M16.2 7.1a4.2 4.2 0 1 1-8.4 0 4.2 4.2 0 1 1 8.4 0ZM4 21v-1a8.1 6 0 0 1 16 0v1',
gift:'M3 8h18v5H3zM5 13v8h14v-8M12 8v13M12 8c0-6-6-7-6-3 0 2 2 3 6 3Zm0 0c0-6 6-7 6-3 0 2-2 3-6 3Z',
moto:'M5 16m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M19 16m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M5 16h8l4-7M19 16 15 4h-3M2 9h8l1.4 6M3 6h5',
store:'M4 11v10h16V11M4 3h16l2 6c0 3-5 3-5 0 0 3-5 3-5 0 0 3-5 3-5 0 0 3-5 3-5 0zM10 21v-6h5v6',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
roll:'M3 9a9 5.5 0 1 0 18 0A9 5.5 0 1 0 3 9M9 9a3 1.6 0 1 0 6 0A3 1.6 0 1 0 9 9M3 9v6c0 7 18 7 18 0V9',
pizza:'M3 21 8 3Q19 5 21 16ZM7 7q8 1.5 10 10M10 12h.2M12 15h.2M7 16h.2',
set:'M3 8h18v12H3zM5 8l2-4h10l2 4M3 12h18M8 16h2m4 0h2',
bowl:'M2 11h20c-1 5-4 8-10 8S3 16 2 11ZM9 21h6M10 11 20 2M14 11l8-5M6 5v1m0 2v3',
snack:'M4 10q8 4 16 0l-2 11H6L4 10ZM6 10 4 4l3-1 2 7M10 10V2h3v7m1 1 1-5 3-2 1 1-2 6',
soup:'M2 11h20c-1 5-4 8-10 8S3 16 2 11ZM8 21h8M7 8c2-2-2-3 0-5m5 5c2-2-2-3 0-5m5 5c2-2-2-3 0-5',
menu:'M5 3v6a3 3 0 1 0 6 0V3M8 3v18M19 21V3c-3 0-5 6-5 10h5',
reviews:'M20 17c0 1-1 2-2 2h-7l-6 3v-4c-2 0-3-1-3-3V6c0-2 1-3 3-3h13c2 0 3 1 3 3v9c0 1 0 1-1 2ZM7 9h9m-9 4h5',
sort:'M3 6h18M3 12h13M3 18h8',tick:'M4 12 9 17 20 6',
clock:'M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9ZM12 7v5l4 2',
pin:'M12 22S4 15 4 10a8 8 0 0 1 16 0c0 5-8 12-8 12ZM9 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
phone:'M5 3H3c0 11 7 18 18 18v-5l-5-2-2 2-6-6 2-2-2-5H5Z',
trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
flag:'M5 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0',
edit:'M4 20h4L21 7 17 3 4 16v4ZM14 6l4 4'
};
const icon=(key,fill=false)=>'<svg aria-hidden="true" class="i i-'+key+'" width="22" height="22" viewBox="0 0 24 24" fill="'+(fill||key==='star'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(e=>e.outerHTML=icon(e.dataset.icon));
