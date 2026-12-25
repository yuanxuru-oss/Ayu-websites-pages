export const reduced = matchMedia('(prefers-reduced-motion: reduce)');

export function reveal(host, previous) {
  host.querySelector('.pc-pixels')?.remove();
  if (reduced.matches || !host.clientWidth) return;
  const layer = document.createElement('canvas');
  layer.className = 'pc-pixels';
  layer.setAttribute('aria-hidden','true');
  const w = layer.width = host.clientWidth;
  const h = layer.height = host.clientHeight;
  const ctx = layer.getContext('2d');
  if (previous) ctx.drawImage(previous,0,0,w,h);
  else {
    ctx.fillStyle = '#192c32';
    ctx.fillRect(0,0,w,h);
  }
  host.append(layer);
  const size = Math.max(10,Math.round(w/36));
  const cells = [];
  for (let x=0;x<w;x+=size) {
    for (let y=0;y<h;y+=size) {
      cells.push({x,y,at:Math.random()*.42+.35*x/w+.23*y/h});
    }
  }
  const start = performance.now() + (previous ? 0 : 240);
  function draw(now) {
    if (!layer.isConnected) return;
    const progress = (now-start)/(previous ? 420 : 580);
    if (progress>1.1 || reduced.matches || !host.clientWidth) return layer.remove();
    for (const cell of cells) {
      const {x,y,at} = cell;
      if (progress<at || cell.done) continue;
      if (progress-at<.08) {
        ctx.fillStyle = (x+y)%(2*size) ? '#efc478' : '#89bda6';
        ctx.fillRect(x,y,size,size);
      } else {
        ctx.clearRect(x,y,size,size);
        cell.done=true;
      }
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

export function secret(container) {
  container.innerHTML = `<div class="pc-secret"><small>AYU OS / hidden.txt</small>
    <strong aria-hidden="true"></strong><p role="status"></p>
    <button>重新读取</button></div>`;
  const panel = container.firstElementChild;
  const line = panel.querySelector('strong');
  const message = panel.querySelector('p');
  const button = panel.querySelector('button');
  const phrase = '你好，终于有人发现这里了。';
  let timer;
  function play() {
    clearInterval(timer);
    message.textContent = '';
    button.disabled = true;
    let step = 0;
    function update() {
      if (!panel.isConnected) return clearInterval(timer);
      const n = Math.floor(step++/2);
      if (reduced.matches || n >= phrase.length) {
        clearInterval(timer);
        line.textContent = phrase;
        message.textContent = '你找到了一枚藏在键盘底下的星星。今晚，借它照亮一个还没画完的梦吧。';
        button.disabled = false;
        return;
      }
      line.textContent = phrase.slice(0,n) + Array.from(phrase.slice(n),() =>
        '※◇＃＊〇△'[Math.floor(Math.random()*6)]).join('');
    }
    timer = setInterval(update,55);
    update();
  }
  button.onclick = play;
  play();
}
