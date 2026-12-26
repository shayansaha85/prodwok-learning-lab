/* setup runs quietly before the lesson. ok(c) checks a step: c.s is the shell (c.s.dk holds Docker's state), c.line what was typed, c.out what was printed. */
const D_ = c => c.s.dk, run = (c, f) => D_(c).ct.some(x => x.st === 'running' && f(x)), nm = (c, n) => D_(c).ct.find(x => x.name === n), im = (c, n) => D_(c).im.some(i => i.r === n || `${i.r}:${i.t}` === n), file = (c, p) => { const s = c.s.stack.find(x => x.root)?.root; let n = s || c.s.root; for (const k of ('home/learner/' + p).split('/')) n = n && n.c && n.c[k]; return n ? n.c : ''; };
const DOCKER_LINES = [
  { name: 'Containers', lessons: [
    { id: 'first', title: 'Run your first container', about: 'An image is a packaged program with everything it needs. A container is that image running. docker run downloads the image if you don\'t have it, then starts a container.', refs: ['docker-run', 'docker-ps', 'docker-images'], tasks: [
      { do: 'Run the hello-world image.', hint: 'docker run hello-world', ok: c => /Hello from Docker/.test(c.out) },
      { do: 'List running containers. There are none, because this one has finished.', hint: 'docker ps', ok: c => /docker (ps|container ls)\s*$/.test(c.line) && /CONTAINER ID/.test(c.out) },
      { do: 'List all containers, including stopped ones.', hint: 'docker ps -a', ok: c => /hello-world/.test(c.out) && /Exited/.test(c.out) },
      { do: 'List the images you have.', hint: 'docker images', ok: c => /REPOSITORY/.test(c.out) } ] },
    { id: 'web', title: 'Run a web server', about: 'Servers keep running, so start them in the background with -d. A container\'s ports are closed to the outside until you publish them: -p 8080:80 joins port 8080 on your machine to port 80 inside.', refs: ['docker-run', 'docker-logs', 'docker-port'], tasks: [
      { do: 'Start nginx in the background. Call it web, and publish it on port 8080.', hint: 'docker run -d --name web -p 8080:80 nginx', ok: c => run(c, x => x.name === 'web' && x.k === 'nginx' && x.ports.some(p => p[0] === 8080 && p[1] === 80)) },
      { do: 'Visit it.', hint: 'curl localhost:8080', ok: c => /Welcome to nginx/.test(c.out) },
      { do: 'Read its logs and find your visit.', hint: 'docker logs web', ok: c => /docker logs/.test(c.line) && /GET \//.test(c.out) } ] },
    { id: 'life', title: 'Stop, start and delete', about: 'A stopped container still exists, along with its files, until you delete it. Deleting is normal. You can always make a new one from the image.', refs: ['docker-stop', 'docker-start', 'docker-rm'], setup: ['docker run -d --name web -p 8080:80 nginx', 'docker run --name old hello-world'], tasks: [
      { do: 'Stop web.', hint: 'docker stop web', ok: c => nm(c, 'web')?.st === 'exited' },
      { do: 'Start it again.', hint: 'docker start web', ok: c => nm(c, 'web')?.st === 'running' },
      { do: 'Delete the stopped container called old.', hint: 'docker rm old', ok: c => !nm(c, 'old') },
      { do: 'Delete web with one command, although it is running.', hint: 'docker rm -f web', ok: c => !nm(c, 'web') } ] },
    { id: 'inside', title: 'Go inside', about: 'docker exec runs a command in a container that is already running. With -it and a shell, you can walk around in there. It has its own files, separate from yours.', refs: ['docker-exec', 'docker-cp', 'docker-diff'], setup: ['docker run -d --name web -p 8080:80 nginx'], tasks: [
      { do: 'Without going in, list /usr/share/nginx/html inside web.', hint: 'docker exec web ls /usr/share/nginx/html', ok: c => !c.s.ct && /exec/.test(c.line) && /index\.html/.test(c.out) },
      { do: 'Open a shell inside web. Watch the prompt change.', hint: 'docker exec -it web sh', ok: c => !!c.s.ct },
      { do: 'Replace the home page with your own text.', hint: 'echo "Hello from inside" > /usr/share/nginx/html/index.html', ok: c => { const w = nm(c, 'web'); const h = w && w.fs.c.usr.c.share.c.nginx.c.html.c['index.html']; return h && !/Welcome to nginx/.test(h.c); } },
      { do: 'Leave the container.', hint: 'exit', ok: c => !c.s.ct },
      { do: 'Visit the site to see your change.', hint: 'curl localhost:8080', ok: c => /curl/.test(c.line) && c.code === 0 && !/Welcome to nginx/.test(c.out) } ] } ] },
  { name: 'Building images', lessons: [
    { id: 'dockerfile', title: 'Write a Dockerfile', about: 'A Dockerfile is a recipe for an image. FROM picks a starting image, COPY adds your files, and CMD says what to run. Your website is in the site directory.', refs: ['df-from', 'df-copy', 'docker-build'], setup: ['cd site'], tasks: [
      { do: 'In site, create a Dockerfile that starts from nginx and copies index.html into /usr/share/nginx/html/. You can use nano Dockerfile.', hint: "printf 'FROM nginx\\nCOPY index.html /usr/share/nginx/html/\\n' > Dockerfile", ok: c => /FROM nginx/i.test(file(c, 'site/Dockerfile')) && /COPY\s+\S+\s+\/usr\/share\/nginx\/html/i.test(file(c, 'site/Dockerfile')) },
      { do: 'Build it and name the image mysite.', hint: 'docker build -t mysite .', ok: c => im(c, 'mysite') },
      { do: 'Run it in the background on port 8080.', hint: 'docker run -d -p 8080:80 mysite', ok: c => run(c, x => x.im === 'mysite' && x.ports.some(p => p[0] === 8080)) },
      { do: 'Visit your site.', hint: 'curl localhost:8080', ok: c => /My first container/.test(c.out) } ] },
    { id: 'python-app', title: 'Package a Python app', about: 'The hello directory holds a small web app that needs the Flask library. RUN installs things while the image is built. WORKDIR sets the directory, and the app listens on port 5000.', refs: ['df-run', 'df-workdir', 'df-cmd'], setup: ['cd hello'], tasks: [
      { do: 'Read app.py to see what it needs.', hint: 'cat app.py', ok: c => /flask/i.test(c.out) },
      { do: 'Write a Dockerfile: start from python:3.12-slim, work in /app, copy everything, install requirements.txt, and run python app.py.', hint: "printf 'FROM python:3.12-slim\\nWORKDIR /app\\nCOPY . .\\nRUN pip install -r requirements.txt\\nCMD [\"python\", \"app.py\"]\\n' > Dockerfile", ok: c => { const f = file(c, 'hello/Dockerfile'); return /FROM python/i.test(f) && /pip/.test(f) && /CMD/i.test(f) && /COPY/i.test(f); } },
      { do: 'Build it as hello.', hint: 'docker build -t hello .', ok: c => im(c, 'hello') },
      { do: 'Run it on port 5000 and visit it.', hint: 'docker run -d --name hi -p 5000:5000 hello; curl localhost:5000', ok: c => /Hello, world/.test(c.out) } ] },
    { id: 'cache', title: 'Build faster', about: 'Docker saves the result of each step and reuses it until something changes. Every later step then runs again. So copy the list of libraries first, install them, and copy your code last.', refs: ['docker-build', 'df-ignore', 'docker-history'], setup: ['cd hello', "printf 'FROM python:3.12-slim\\nWORKDIR /app\\nCOPY . .\\nRUN pip install -r requirements.txt\\nCMD [\"python\", \"app.py\"]\\n' > Dockerfile", 'docker build -t hello .'], tasks: [
      { do: 'Build again without changing anything. Look for CACHED.', hint: 'docker build -t hello .', ok: c => /CACHED.*pip/.test(c.err) },
      { do: 'Add a comment to app.py and rebuild. The slow pip step runs again.', hint: 'echo "# note" >> app.py; docker build -t hello .', ok: c => /=> \[\d\/\d\] RUN pip/.test(c.err) },
      { do: 'Rewrite the Dockerfile so requirements.txt is copied and installed before the rest.', hint: "printf 'FROM python:3.12-slim\\nWORKDIR /app\\nCOPY requirements.txt .\\nRUN pip install -r requirements.txt\\nCOPY . .\\nCMD [\"python\", \"app.py\"]\\n' > Dockerfile", ok: c => /COPY\s+requirements\.txt[\s\S]*RUN pip[\s\S]*COPY\s+\.\s/i.test(file(c, 'hello/Dockerfile')) },
      { do: 'Build, change app.py once more, and build again. This time pip stays cached.', hint: 'docker build -t hello .; echo "# more" >> app.py; docker build -t hello .', ok: c => /CACHED.*pip/.test(c.err) && /=> \[\d\/\d\] COPY \. \./.test(c.err) } ] },
    { id: 'env', title: 'Change settings without rebuilding', about: 'Settings that differ from place to place, such as names and addresses, belong in environment variables. Pass them with -e when you start the container.', refs: ['df-env', 'docker-run', 'docker-inspect'], setup: ['cd hello', "printf 'FROM python:3.12-slim\\nWORKDIR /app\\nCOPY . .\\nRUN pip install -r requirements.txt\\nCMD [\"python\", \"app.py\"]\\n' > Dockerfile", 'docker build -t hello .'], tasks: [
      { do: 'Start hello on port 5000 with NAME set to Pune.', hint: 'docker run -d --name pune -p 5000:5000 -e NAME=Pune hello', ok: c => run(c, x => x.env.NAME === 'Pune') },
      { do: 'Visit it.', hint: 'curl localhost:5000', ok: c => /Hello, Pune/.test(c.out) },
      { do: 'Try to start the postgres database with no settings, in the background, called db.', hint: 'docker run -d --name db postgres', ok: c => nm(c, 'db')?.st === 'exited' },
      { do: 'It stopped at once. Find out why.', hint: 'docker logs db', ok: c => /POSTGRES_PASSWORD/.test(c.out) },
      { do: 'Delete it and start it properly.', hint: 'docker rm db; docker run -d --name db -e POSTGRES_PASSWORD=secret postgres', ok: c => run(c, x => x.k === 'postgres') } ] } ] },
  { name: 'Data and networks', lessons: [
    { id: 'volumes', title: 'Keep your data', about: 'Files inside a container disappear when it is deleted. A volume is storage that lives outside, so a new container can pick up where the old one stopped.', refs: ['docker-volume', 'docker-run'], tasks: [
      { do: 'Create a volume called notes.', hint: 'docker volume create notes', ok: c => 'notes' in D_(c).vo },
      { do: 'Run alpine with that volume at /data, and create the file /data/hello.txt. Add --rm to clean up.', hint: 'docker run --rm -v notes:/data alpine touch /data/hello.txt', ok: c => 'hello.txt' in (D_(c).vo.notes?.n.c || {}) },
      { do: 'That container is gone. Use a new one to list /data.', hint: 'docker run --rm -v notes:/data alpine ls /data', ok: c => /docker run/.test(c.line) && /hello\.txt/.test(c.out) } ] },
    { id: 'bind', title: 'Edit files live', about: 'You can also share a directory from your own machine. The container sees your edits at once, which is ideal while you are developing.', refs: ['docker-volume', 'docker-run'], tasks: [
      { do: 'Run nginx on port 8080 and share your site directory as /usr/share/nginx/html.', hint: 'docker run -d --name live -p 8080:80 -v ./site:/usr/share/nginx/html nginx', ok: c => run(c, x => x.vol.some(v => v.k === 'bind' && v.d.startsWith('/usr/share/nginx/html'))) },
      { do: 'Change site/index.html on your own machine to say Live edit.', hint: 'echo "Live edit" > site/index.html', ok: c => /Live edit/i.test(file(c, 'site/index.html')) },
      { do: 'Visit the site. No rebuild needed.', hint: 'curl localhost:8080', ok: c => /curl/.test(c.line) && /Live edit/i.test(c.out) } ] },
    { id: 'networks', title: 'Connect containers', about: 'Containers on a network that you create can reach each other by name. On the default network they can\'t, which surprises many people.', refs: ['docker-network', 'docker-exec'], setup: ['docker run -d --name cache redis'], tasks: [
      { do: 'From a new alpine container, try to ping cache. It fails.', hint: 'docker run --rm alpine ping cache', ok: c => /bad address/.test(c.out + c.err) },
      { do: 'Create a network called shop.', hint: 'docker network create shop', ok: c => 'shop' in D_(c).nw },
      { do: 'Connect cache to it.', hint: 'docker network connect shop cache', ok: c => nm(c, 'cache')?.net === 'shop' },
      { do: 'Ping cache again from a new container on the same network.', hint: 'docker run --rm --network shop alpine ping cache', ok: c => /0% packet loss/.test(c.out) } ] } ] },
  { name: 'Whole apps', lessons: [
    { id: 'compose', title: 'Start everything with Compose', about: 'Real apps have several parts. compose.yaml lists them, and one command starts them all on a shared network. The shop directory has a web app that counts visitors in Redis, and it expects Redis to be called cache.', refs: ['docker-compose', 'docker-network'], setup: ['cd shop'], tasks: [
      { do: 'Write compose.yaml with two services: web, built from ./web and published on 5000:5000, and cache, using the redis image.', hint: "printf 'services:\\n  web:\\n    build: ./web\\n    ports:\\n      - \"5000:5000\"\\n  cache:\\n    image: redis\\n' > compose.yaml", ok: c => { const f = file(c, 'shop/compose.yaml') || file(c, 'shop/docker-compose.yml'); return /web:/.test(f) && /cache:/.test(f) && /redis/.test(f) && /5000:5000/.test(f); } },
      { do: 'Start everything in the background.', hint: 'docker compose up -d', ok: c => run(c, x => x.alias === 'web') && run(c, x => x.alias === 'cache') },
      { do: 'Visit the app twice and watch it count.', hint: 'curl localhost:5000; curl localhost:5000', ok: c => /visitor [2-9]/.test(c.out) },
      { do: 'Show the logs of both services.', hint: 'docker compose logs', ok: c => /web-1/.test(c.out) && /cache-1/.test(c.out) },
      { do: 'Shut it all down.', hint: 'docker compose down', ok: c => !D_(c).ct.some(x => x.proj === 'shop') } ] },
    { id: 'share', title: 'Share an image', about: 'A registry such as Docker Hub stores images for others to pull. The image name must start with your account name, and the tag should be a version.', refs: ['docker-tag', 'docker-push', 'docker-login'], setup: ['cd site', "printf 'FROM nginx\\nCOPY index.html /usr/share/nginx/html/\\n' > Dockerfile", 'docker build -t mysite .'], tasks: [
      { do: 'Tag mysite as learner/mysite, version 1.0.', hint: 'docker tag mysite learner/mysite:1.0', ok: c => im(c, 'learner/mysite:1.0') },
      { do: 'Sign in as learner. This lab only pretends, so there is no password.', hint: 'docker login -u learner', ok: c => !!D_(c).login },
      { do: 'Push it.', hint: 'docker push learner/mysite:1.0', ok: c => /Pushed/.test(c.out) } ] },
    { id: 'debug', title: 'Fix a broken deployment', about: 'No step-by-step help here. Someone started a site and it doesn\'t work. Use what you know to find out why and put it right.', refs: ['docker-ps', 'docker-logs', 'docker-port'], setup: ['docker run -d --name shopfront -p 8080:8080 nginx', 'docker run -d --name orders mysql'], tasks: [
      { do: 'The site on localhost:8080 doesn\'t answer. Replace shopfront so that it does.', hint: 'docker rm -f shopfront; docker run -d --name shopfront -p 8080:80 nginx; curl localhost:8080', ok: c => run(c, x => x.name === 'shopfront' && x.ports.some(p => p[0] === 8080 && p[1] === 80)) },
      { do: 'The orders database isn\'t running either. Get it running.', hint: 'docker logs orders; docker rm orders; docker run -d --name orders -e MYSQL_ROOT_PASSWORD=secret mysql', ok: c => run(c, x => x.name === 'orders') },
      { do: 'Finally, remove everything that is stopped or unused.', hint: 'docker system prune', ok: c => /prune/.test(c.line) && c.code === 0 } ] } ] },
];
if (typeof module !== 'undefined') module.exports = { DOCKER_LINES };
