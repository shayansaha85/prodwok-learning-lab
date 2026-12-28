const DOCKER_REF = String.raw`
# Running containers
@docker run | create a container from an image and start it | docker run [options] image [command]
-d :: run in the background
-it :: interactive, with a terminal
--name NAME :: a name you choose
-p HOST:CONTAINER :: publish a port
-e NAME=VALUE :: set an environment variable
-v SOURCE:PATH :: attach a volume or directory
--rm :: delete the container when it stops
--network NAME :: join a network
--restart unless-stopped :: start again after a crash or reboot
-P :: publish every port the image names, on free ports
-m 256m, --cpus 1 :: limit memory and processors
-u USER :: run as this user
-w DIR :: start in this directory
--entrypoint CMD :: replace the entrypoint
--env-file FILE :: read variables from a file
--mount type=bind,source=S,target=T :: like -v, spelled out
--read-only :: the container can't change its own files
$ docker run hello-world :: Check that Docker works
$ docker run -d --name site -p 8080:80 nginx; curl localhost:8080 :: A web server on port 8080
$ docker run --rm alpine echo hi :: Run one command, then clean up
$ docker run -it --rm alpine :: A shell inside a new container. Type exit to leave
! Options go before the image name. Anything after it is the command to run inside.
@docker ps | list containers | docker ps [options]
-a :: include stopped ones
-q :: IDs only
$ docker ps :: What is running?
$ docker ps -a :: Everything, with exit codes
@docker stop | stop a container politely | docker stop container...
$ docker run -d --name a1 nginx; docker stop a1 :: It gets 10 seconds to finish its work
@docker start | start a stopped container again | docker start container...
$ docker run -d --name a2 nginx; docker stop a2; docker start a2 :: Its files are still there
@docker restart | stop and start a container | docker restart container...
$ docker run -d --name a3 redis; docker restart a3 :: Often used after changing a setting
@docker kill | stop a container at once | docker kill container...
$ docker run -d --name a4 nginx; docker kill a4 :: Use only if stop doesn't work
@docker pause | freeze a container without stopping it | docker pause container
$ docker run -d --name a5 nginx; docker pause a5; docker unpause a5 :: Freeze, then continue
@docker rm | delete containers | docker rm [options] container...
-f :: even if it is running
$ docker run --name b1 hello-world; docker rm b1 :: Delete a stopped container
$ docker run -d --name b2 nginx; docker rm -f b2 :: Stop and delete in one step
! Files written inside the container go too, unless they are in a volume.
@docker rename | change a container's name | docker rename old new
$ docker run -d --name b3 nginx; docker rename b3 front :: The ID stays the same
@docker create | make a container without starting it | docker create [options] image
$ docker create --name later nginx; docker start later :: Prepare now, start later
@docker update | change the limits of a container | docker update [options] container
--restart POLICY :: a new restart policy
-m SIZE, --cpus N :: new limits
$ docker run -d --name c1 redis; docker update --restart unless-stopped c1 :: No need to make it again
@docker wait | wait until a container stops, and print its exit code | docker wait container
$ docker run -d --name job alpine echo done; docker wait job :: 0 means all went well
@docker attach | connect your terminal to the main program of a container | docker attach container
$ docker attach web :: Ctrl+C would stop it. Usually docker logs -f or docker exec is better

# Looking inside
@docker logs | show what a container has printed | docker logs [options] container
-f :: keep following
--tail N :: only the last N lines
$ docker run -d --name c1 redis; docker logs c1 :: First place to look when something fails
@docker exec | run a command in a running container | docker exec [options] container command
-it :: interactive, with a terminal
-e NAME=VALUE :: set a variable
$ docker run -d --name c2 nginx; docker exec c2 ls /usr/share/nginx/html :: Look at the web files
$ docker run -d --name c3 redis; docker exec c3 redis-cli ping :: Use a tool inside
$ docker run -d --name c4 nginx; docker exec -it c4 sh :: Open a shell. Type exit to leave
@docker inspect | show every detail of a container, image, volume or network | docker inspect [options] name
-f FORMAT :: print one value
$ docker run -d --name c5 nginx; docker inspect -f '{{.State.Status}}' c5 :: One value
$ docker inspect c5 :: Everything, as JSON
@docker port | show published ports | docker port container
$ docker run -d --name c6 -p 8090:80 nginx; docker port c6 :: Which port on my machine?
@docker top | list the processes in a container | docker top container
$ docker run -d --name c7 nginx; docker top c7 :: Usually just one main program
@docker stats | show CPU and memory use | docker stats
$ docker stats :: One line for each running container
@docker diff | list files changed since the container started | docker diff container
$ docker run -d --name c8 nginx; docker exec c8 touch /new.txt; docker diff c8 :: A is added, C is changed, D is deleted
@docker cp | copy files between your machine and a container | docker cp source destination
$ docker run -d --name c9 nginx; docker cp ~/site/index.html c9:/usr/share/nginx/html/index.html :: Copy in
$ docker cp c9:/etc/nginx/nginx.conf . :: Copy out
@docker events | watch what Docker does, as it happens | docker events [--since 10m]
$ docker events --since 10m :: Starts, stops and crashes

# Images
@docker images | list images on this machine | docker images [name]
-q :: IDs only
$ docker pull alpine; docker images :: Name, tag and size
@docker pull | download an image | docker pull image[:tag]
$ docker pull python:3.12-slim :: A specific, smaller version
! Without a tag you get latest, which changes over time. Name a version for real projects.
@docker search | look for images on Docker Hub | docker search word
$ docker search database :: Images that mention it
@docker build | make an image from a Dockerfile | docker build [options] directory
-t NAME:TAG :: name the image
-f FILE :: a Dockerfile with another name
--no-cache :: run every step again
--build-arg NAME=VALUE :: set an ARG
$ cd ~/shop/web; docker build -t shop-web . :: The dot means this directory
! Steps that haven't changed are CACHED. Put the ones that change often last.
@docker tag | give an image another name | docker tag image new-name[:tag]
$ docker pull nginx; docker tag nginx asha/web:1.0 :: Needed before pushing
@docker push | upload an image to a registry | docker push account/image[:tag]
$ docker login -u asha; docker pull nginx; docker tag nginx asha/web; docker push asha/web :: The name must start with your account
@docker login | sign in to a registry | docker login [-u name] [registry]
$ docker login -u asha :: Docker Hub, if you name no registry
@docker rmi | delete images | docker rmi image...
-f :: even if a container uses it
$ docker pull busybox; docker rmi busybox :: Free some space
@docker history | show the layers of an image | docker history image
$ docker pull nginx; docker history nginx :: Which step made it big?
@docker commit | save a container's current files as an image | docker commit container image
$ docker run -d --name d1 nginx; docker commit d1 my-nginx :: Quick, but hard to repeat
! A Dockerfile is better, because anyone can rebuild it.
@docker save | write an image to a file | docker save -o file.tar image
$ docker pull nginx; docker save -o nginx.tar nginx :: Take it to a machine without internet, then use docker load
@docker load | read an image from a file made by save | docker load -i file.tar
$ docker pull alpine; docker save -o a.tar alpine; docker rmi alpine; docker load -i a.tar :: The image is back
@docker image | commands for images, in one place | docker image ls | rm | prune | history
prune :: delete images without a name
prune -a :: delete all images that no container uses
$ docker image ls :: The same as docker images
@docker export | write the files of a container to a tar, without layers or settings | docker export -o file.tar container
$ docker export -o web.tar web :: docker import turns it into an image again. To move an image, use save
@docker buildx | build with more options, such as for several processor types | docker buildx build --platform list
$ docker buildx build --platform linux/amd64,linux/arm64 -t me/app --push . :: One name that works on PCs, Macs and Raspberry Pis

# Dockerfile
@df-from=FROM | choose the image to start from | FROM image[:tag] [AS name]
$ mkdir -p ~/t1; cd ~/t1; printf 'FROM alpine\nCMD ["echo", "hi"]\n' > Dockerfile; docker build -t t1 .; docker run t1 :: The smallest useful Dockerfile
! With AS you can name a stage and copy only its results into a smaller final image.
@df-workdir=WORKDIR | set the directory for the steps that follow | WORKDIR /path
$ mkdir -p ~/t2; cd ~/t2; printf 'FROM alpine\nWORKDIR /app\nCMD ["pwd"]\n' > Dockerfile; docker build -t t2 .; docker run t2 :: Created if it is missing
@df-copy=COPY | copy files from your project into the image | COPY source... destination
--from=STAGE :: copy from an earlier stage
$ mkdir -p ~/t3; cd ~/t3; echo hello > a.txt; printf 'FROM alpine\nCOPY a.txt /\nCMD ["cat", "/a.txt"]\n' > Dockerfile; docker build -t t3 .; docker run t3 :: Only files in the build directory can be copied
@df-run=RUN | run a command while building | RUN command
$ mkdir -p ~/t4; cd ~/t4; printf 'FROM alpine\nRUN echo built > /note\nCMD ["cat", "/note"]\n' > Dockerfile; docker build -t t4 .; docker run t4 :: Its result is saved in the image
! Join related commands with && so they make one layer.
@df-cmd=CMD | set the command a container runs | CMD ["program", "argument"]
$ mkdir -p ~/t5; cd ~/t5; printf 'FROM alpine\nCMD ["echo", "default"]\n' > Dockerfile; docker build -t t5 .; docker run t5; docker run t5 echo changed :: Easy to replace when you run it
@df-entrypoint=ENTRYPOINT | set a fixed program, with CMD as its default arguments | ENTRYPOINT ["program"]
$ mkdir -p ~/t6; cd ~/t6; printf 'FROM alpine\nENTRYPOINT ["echo"]\nCMD ["hi"]\n' > Dockerfile; docker build -t t6 .; docker run t6; docker run t6 bye :: Words after the image become arguments
@df-env=ENV | set an environment variable in the image | ENV NAME=value
$ mkdir -p ~/t7; cd ~/t7; printf 'FROM alpine\nENV COLOR=blue\nCMD ["printenv", "COLOR"]\n' > Dockerfile; docker build -t t7 .; docker run t7; docker run -e COLOR=red t7 :: Replace it with -e
! Never put passwords here. Anyone with the image can read them.
@df-expose=EXPOSE | note which port the app uses | EXPOSE port
$ docker pull nginx; docker inspect -f '{{.Config.ExposedPorts}}' nginx :: It is only a note. You still need -p
@df-ignore=.dockerignore | keep files out of the build | one pattern on each line
$ cd ~/hello; echo "*.tmp" > .dockerignore; cat .dockerignore :: Leave out logs, secrets and node_modules
@df-arg=ARG | a value you can set while building | ARG NAME[=default]
$ mkdir -p ~/t8; cd ~/t8; printf 'FROM alpine⏎ARG V=dev⏎RUN echo $V > /v⏎CMD ["cat", "/v"]⏎' > Dockerfile; docker build --build-arg V=2.0 -t t8 .; docker run t8 :: Set it with --build-arg
! It is gone when the container runs, but docker history still shows it. Don't use it for secrets.
@df-stages=multi-stage builds | build in one image and ship another | FROM a AS build ... FROM b COPY --from=build
$ mkdir -p ~/t9; cd ~/t9; printf 'FROM python:3.12 AS build⏎RUN echo ready > /out⏎FROM alpine⏎COPY --from=build /out /out⏎CMD ["cat", "/out"]⏎' > Dockerfile; docker build -t t9 .; docker run t9; docker images :: t9 is as small as alpine
! docker build --target build stops after that stage.
@df-user=USER | choose who runs the program | USER name
$ mkdir -p ~/t10; cd ~/t10; printf 'FROM alpine⏎RUN adduser -D app⏎USER app⏎CMD ["whoami"]⏎' > Dockerfile; docker build -t t10 .; docker run t10 :: Not root any more
! Put it after the steps that install things, because those need root. On Debian images, use useradd -m app.
@df-healthcheck=HEALTHCHECK | a command that tests whether the app works | HEALTHCHECK CMD command
--interval=30s :: how often
--retries=3 :: failures in a row before it counts as unhealthy
$ mkdir -p ~/t11; cd ~/t11; printf 'FROM nginx⏎HEALTHCHECK CMD curl -f http://localhost/ || exit 1⏎' > Dockerfile; docker build -t t11 .; docker run -d t11; docker ps :: The status says healthy
@df-label=LABEL | attach facts to an image | LABEL name=value
$ mkdir -p ~/t12; cd ~/t12; printf 'FROM alpine⏎LABEL team=web version=1.0⏎' > Dockerfile; docker build -t t12 .; docker inspect -f '{{.Config.Labels}}' t12 :: Who made it, and which version
@df-add=ADD | like COPY, and it also unpacks tar files and downloads addresses | ADD source destination
$ mkdir -p ~/t13; cd ~/t13; echo hi > a.txt; printf 'FROM alpine⏎ADD a.txt /⏎CMD ["cat", "/a.txt"]⏎' > Dockerfile; docker build -t t13 .; docker run t13 :: For plain files, COPY is clearer
@df-volume=VOLUME | mark a directory whose data should live outside the container | VOLUME /path
$ mkdir -p ~/t14; cd ~/t14; printf 'FROM alpine⏎VOLUME /data⏎' > Dockerfile; docker build -t t14 . :: Name the volume yourself with -v when you run it

# Data and networks
@docker volume | manage storage that outlives containers | docker volume create | ls | inspect | rm | prune
$ docker volume create notes; docker run --rm -v notes:/data alpine touch /data/a.txt; docker run --rm -v notes:/data alpine ls /data :: Two containers, same data
$ docker volume ls :: List them
! A named volume suits databases. A directory such as -v ./site:/app suits code you are editing.
@docker network | let containers find each other by name | docker network create | ls | connect | inspect | rm
$ docker network create shop; docker run -d --name db --network shop redis; docker run --rm --network shop alpine ping db :: The name works as an address
$ docker network ls :: List them
! On the default network, containers can't use names. Create your own.
@docker compose | run several containers from one file | docker compose [command]
up -d :: create and start everything
down :: stop and delete containers and network
down -v :: delete the volumes too
ps, logs, exec :: like the docker commands, by service name
up -d --build :: rebuild images first
$ mkdir -p ~/c1; cd ~/c1; printf 'services:\n  web:\n    image: nginx\n    ports:\n      - "8085:80"\n' > compose.yaml; docker compose up -d; docker compose ps :: One service
$ cd ~/c1; docker compose down :: Clean up
! Indent with spaces, never tabs.
@compose-file=compose.yaml | the file that describes an app | services, volumes, networks
image, build :: a ready image, or a directory with a Dockerfile
ports, volumes, environment :: like -p, -v and -e
env_file :: read variables from a file
depends_on :: start these first
restart :: a restart policy
command :: replace the CMD
healthcheck :: a test command
${"$"}{NAME:-value} :: from .env or your shell, with a default
$ mkdir -p ~/c2; cd ~/c2; echo "PORT=8086" > .env; printf 'services:⏎  web:⏎    image: nginx⏎    ports:⏎      - "${"$"}{PORT:-80}:80"⏎' > compose.yaml; docker compose config :: The file with its values filled in
! Older guides call it docker-compose.yml and start with a version line. You no longer need that line.

# Housekeeping
@docker system | show disk use, and clean up | docker system df | prune
prune -a :: also delete images that no container uses
$ docker system df :: What takes the space?
$ docker system prune :: Delete stopped containers and unused networks
@docker info | show details of this Docker installation | docker info
$ docker info :: Counts and version
@docker version | show the version | docker version
$ docker version :: Worth including when you ask for help
@docker scout | check an image for known security problems | docker scout cves image
$ docker scout cves nginx :: Update the base image to fix most of them
@docker container prune | delete all stopped containers | docker container prune
$ docker run alpine echo x; docker container prune :: Running ones are safe
@docker context | point the docker command at another machine | docker context create | use | ls
$ docker context create server --docker "host=ssh://me@example.com" :: Then docker context use server

# Many machines
@docker swarm | join several machines into one cluster | docker swarm init | join
$ docker swarm init :: This machine becomes the manager
! Built into Docker and simple. Larger companies mostly use Kubernetes, which runs the same images.
@docker service | run copies of a container across a swarm | docker service create | ls | scale
$ docker service create --name web --replicas 3 -p 80:80 nginx :: Three copies, restarted when one fails
$ docker service scale web=5 :: Two more
@docker stack | run a compose.yaml on a swarm | docker stack deploy -c compose.yaml name
$ docker stack deploy -c compose.yaml shop :: The same file, now on many machines
@docker secret | store passwords safely in a swarm | docker secret create name file
$ docker secret create db_password password.txt :: The container reads it from /run/secrets/db_password

# Background
@what-is-docker=containers and virtual machines | how a container differs from a virtual machine | image -> container
Virtual machine :: a whole computer in software, with its own system. Gigabytes, and slow to start
Container :: only your program and its files. It shares the Linux kernel of the machine
Namespaces :: a kernel feature. Each container sees only its own processes, files and network
Control groups :: a kernel feature that limits memory and processor time
Union file system :: stacks the layers of an image, so that images share them
$ docker run --rm alpine cat /etc/os-release; docker run --rm ubuntu cat /etc/os-release :: Two systems side by side, in a moment
@docker-security=security checklist | habits that keep containers safe | small, not root, up to date
Small images :: fewer programs mean fewer holes
USER :: don't run as root
Fixed versions :: python:3.12-slim, not latest
No secrets in images :: pass them when you start the container
127.0.0.1 :: don't open ports to everyone without a reason
Never share /var/run/docker.sock :: whoever has it controls the whole machine
$ docker run --rm --read-only --cap-drop ALL alpine id :: A container that can do very little

`;
if (typeof module !== 'undefined') module.exports = { DOCKER_REF };
