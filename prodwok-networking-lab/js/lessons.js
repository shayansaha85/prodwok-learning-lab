/* setup breaks the network quietly before a lesson. ok(c) checks a step: c.s.net.n holds the machines, c.out what was printed. */
const N = c => c.s.net.n, brk = f => sh => LinuxLab.breakIt(sh, f), at = (c, n) => c.s.at === n, good = c => /0% packet loss/.test(c.out) && !/100% packet loss/.test(c.out), file = (c, m, p) => { let n = m === c.s.at ? c.s.root : c.s.box[m].root; for (const k of p.split('/')) n = n?.c?.[k]; return n ? n.c : ''; };
const NET_LINES = [
  { name: 'Foundations', lessons: [
    { id: 'address', title: 'Find your address', about: 'Every machine on a network has an IP address. Yours is on a network card called eth0. The part after the slash says how big the network is.', refs: ['ip-address', 'ip-addr', 'subnet'], tasks: [
      { do: 'Show this machine\'s addresses.', hint: 'ip addr', ok: c => /^ip /.test(c.line.trim()) && /192\.168\.1\.10/.test(c.out) },
      { do: 'Work out the size of your network: use ipcalc on your address with its /24.', hint: 'ipcalc 192.168.1.10/24', ok: c => /Hosts:\s+254/.test(c.out) },
      { do: 'Do the same with /26. How many machines fit now?', hint: 'ipcalc 192.168.1.10/26', ok: c => /Hosts:\s+62/.test(c.out) } ] },
    { id: 'ping', title: 'Is anyone there?', about: 'ping sends a small message and waits for an answer. It is the first test for almost any network problem.', refs: ['ping', 'mac', 'ip-neigh'], tasks: [
      { do: 'Ping the printer, 2 times.', hint: 'ping -c 2 printer', ok: c => /ping/.test(c.line) && /192\.168\.1\.20/.test(c.out) && good(c) },
      { do: 'Ping 192.168.1.99. Nobody has that address.', hint: 'ping -c 2 192.168.1.99', ok: c => /Unreachable/.test(c.out) },
      { do: 'List the hardware addresses your machine has learned.', hint: 'ip neigh', ok: c => /neigh|arp/.test(c.line) && /02:00:00:00:01:20/.test(c.out) } ] },
    { id: 'routes', title: 'Out to the internet', about: 'Your machine talks directly only to its own network. Everything else goes to the gateway, a router that passes it on. Each router along the way is called a hop.', refs: ['gateway', 'ip-route', 'traceroute'], tasks: [
      { do: 'Show your routes and find the gateway.', hint: 'ip route', ok: c => /default via 192\.168\.1\.1/.test(c.out) },
      { do: 'Trace the path to example.com.', hint: 'traceroute example.com', ok: c => /traceroute|mtr|tracepath/.test(c.line) && /isp/.test(c.out) },
      { do: 'Trace the path to the server. It is on your own network, so there is no hop between.', hint: 'traceroute server', ok: c => /traceroute|mtr|tracepath/.test(c.line) && /192\.168\.1\.30/.test(c.out) && !/isp/.test(c.out) } ] },
    { id: 'dns', title: 'Names and DNS', about: 'People use names, machines use numbers. DNS translates between them. Your machine asks the server listed in /etc/resolv.conf, after checking its own list in /etc/hosts.', refs: ['dns', 'dig', 'hosts'], tasks: [
      { do: 'Find the address of www.example.com.', hint: 'dig +short www.example.com', ok: c => /dig|nslookup|host/.test(c.line) && /198\.51\.100\.80/.test(c.out) },
      { do: 'Find which server handles mail for example.com.', hint: 'dig +short example.com MX', ok: c => /mail\.example\.com/.test(c.out) },
      { do: 'Give the server a second name, files, in /etc/hosts.', hint: 'echo "192.168.1.30 files" | sudo tee -a /etc/hosts', ok: c => c.s.look('files').ip === '192.168.1.30' },
      { do: 'Ping it by its new name.', hint: 'ping -c 1 files', ok: c => /ping.*files/.test(c.line) && good(c) } ] } ] },
  { name: 'Services', lessons: [
    { id: 'ports', title: 'Ports and services', about: 'One machine can offer many services. A port number says which one you want: 80 for the web, 22 for SSH. A port is open only when a program is listening on it.', refs: ['port', 'nc', 'ss'], tasks: [
      { do: 'Fetch the web page on server.', hint: 'curl http://server', ok: c => /Team server/.test(c.out) },
      { do: 'Test whether port 22 on server is open.', hint: 'nc -zv server 22', ok: c => /server.*22 port.*succeeded/.test(c.err) },
      { do: 'Test port 3306 on server. Notice the word refused.', hint: 'nc -zv server 3306', ok: c => /3306.*refused/.test(c.err) },
      { do: 'Move to the server, and list what is listening there.', hint: 'ssh server; ss -tln', ok: c => at(c, 'server') && /LISTEN/.test(c.out) } ] },
    { id: 'service', title: 'Bring a service back', about: 'When a machine answers ping but refuses a connection, the network is fine and the program has stopped.', refs: ['systemctl', 'ssh', 'curl'], setup: brk(n => { n.n.server.svc.nginx.on = false; }), tasks: [
      { do: 'Try to open http://server.', hint: 'curl http://server', ok: c => /refused/.test(c.err) },
      { do: 'Log in to server and check nginx.', hint: 'ssh server; systemctl status nginx', ok: c => at(c, 'server') && /inactive/.test(c.out) },
      { do: 'Start it.', hint: 'sudo systemctl start nginx', ok: c => N(c).server.svc.nginx.on },
      { do: 'Go back to the laptop and try again.', hint: 'exit', ok: c => at(c, 'laptop') },
      { do: 'Open http://server.', hint: 'curl http://server', ok: c => /Team server/.test(c.out) } ] },
    { id: 'firewall', title: 'Set up a firewall', about: 'A firewall blocks every port except those you allow. Allow SSH before you switch it on, or you lock yourself out. Blocked connections time out rather than being refused.', refs: ['ufw', 'nc', 'port'], setup: brk(n => { n.n.server.svc.mysql = { p: 3306, on: true }; }), tasks: [
      { do: 'Port 3306 on server is a database, and anyone can reach it. Check.', hint: 'nc -zv server 3306', ok: c => /3306.*succeeded/.test(c.err) },
      { do: 'On server, allow ports 22 and 80.', hint: 'ssh server; sudo ufw allow 22; sudo ufw allow 80', ok: c => [22, 80].every(p => N(c).server.fw?.allow.includes(p)) },
      { do: 'Switch the firewall on.', hint: 'sudo ufw enable', ok: c => N(c).server.fw?.on && [22, 80].every(p => N(c).server.fw.allow.includes(p)) },
      { do: 'Go back to the laptop.', hint: 'exit', ok: c => at(c, 'laptop') },
      { do: 'Test 3306 again. This time it is blocked.', hint: 'nc -zv server 3306', ok: c => /3306.*timed out/.test(c.err) } ] } ] },
  { name: 'Repairs', lessons: [
    { id: 'no-link', title: 'Nothing works at all', about: 'Work from the bottom up: is the card on, is there an address, is there a gateway, do names work? Stop at the first thing that is wrong.', refs: ['layers', 'ip-link', 'dhcp'], setup: brk(n => { const m = n.n.laptop; m.ifs.eth0.up = false; m.ifs.eth0.ip = ''; m.gw = ''; }), tasks: [
      { do: 'Check the network card.', hint: 'ip link', ok: c => /state DOWN/.test(c.out) },
      { do: 'Turn it on.', hint: 'sudo ip link set eth0 up', ok: c => N(c).laptop.ifs.eth0.up },
      { do: 'It has no address yet. Ask the router for one.', hint: 'sudo dhclient eth0', ok: c => N(c).laptop.ifs.eth0.ip.startsWith('192.168.1.') && !!N(c).laptop.gw },
      { do: 'Ping example.com to confirm.', hint: 'ping -c 2 example.com', ok: c => /ping/.test(c.line) && good(c) } ] },
    { id: 'bad-gateway', title: 'Local works, internet doesn\'t', about: 'You can print, but no website opens. When the local network is fine and everything beyond it fails, look at the gateway.', refs: ['gateway', 'ip-route', 'ping'], setup: brk(n => { n.n.laptop.gw = '192.168.1.254'; }), tasks: [
      { do: 'Ping the printer to confirm the local network works.', hint: 'ping -c 1 printer', ok: c => /192\.168\.1\.20/.test(c.out) && good(c) },
      { do: 'Ping the internet by number: 198.51.100.80.', hint: 'ping -c 1 198.51.100.80', ok: c => /198\.51\.100\.80/.test(c.out) && /100% packet loss/.test(c.out) },
      { do: 'Look at the gateway. The router is really 192.168.1.1.', hint: 'ip route', ok: c => /192\.168\.1\.254/.test(c.out) && /route|ip r/.test(c.line) },
      { do: 'Correct it.', hint: 'sudo ip route replace default via 192.168.1.1', ok: c => N(c).laptop.gw === '192.168.1.1' },
      { do: 'Ping 198.51.100.80 again.', hint: 'ping -c 1 198.51.100.80', ok: c => /ping/.test(c.line) && good(c) } ] },
    { id: 'bad-dns', title: 'Numbers work, names don\'t', about: 'If ping works with an address but not with a name, the connection is fine and DNS is broken.', refs: ['dns', 'resolv', 'dig'], setup: brk((n, r) => { r('laptop').c.etc.c['resolv.conf'] = LinuxLab.Fi('nameserver 192.168.1.77\n'); }), tasks: [
      { do: 'Ping example.com. It fails.', hint: 'ping -c 1 example.com', ok: c => /name resolution/.test(c.err) },
      { do: 'Ping 198.51.100.80. It works.', hint: 'ping -c 1 198.51.100.80', ok: c => good(c) },
      { do: 'See which DNS server this machine asks.', hint: 'cat /etc/resolv.conf', ok: c => /192\.168\.1\.77/.test(c.out) },
      { do: 'Replace it with the router, 192.168.1.1.', hint: 'echo "nameserver 192.168.1.1" | sudo tee /etc/resolv.conf', ok: c => c.s.look('example.com').ip },
      { do: 'Ping example.com again.', hint: 'ping -c 1 example.com', ok: c => /example\.com/.test(c.line) && good(c) } ] },
    { id: 'subnet-mix', title: 'One machine is missing', about: 'The server is switched on, but nobody can reach it. Compare its address with everyone else\'s. Tap the server on the map to work at its keyboard.', refs: ['subnet', 'ip-addr', 'ipcalc'], setup: brk(n => { const m = n.n.server; m.ifs.eth0.ip = '192.168.2.30'; m.gw = ''; }), tasks: [
      { do: 'Confirm that the server doesn\'t answer on 192.168.1.30.', hint: 'ping -c 1 192.168.1.30', ok: c => /100% packet loss/.test(c.out) },
      { do: 'Go to the server\'s keyboard. In this lab, type: console server', hint: 'console server', ok: c => at(c, 'server') },
      { do: 'Look at its address and spot what is wrong.', hint: 'ip addr', ok: c => /192\.168\.2\.30/.test(c.out) },
      { do: 'Replace the address with 192.168.1.30/24.', hint: 'sudo ip addr replace 192.168.1.30/24 dev eth0', ok: c => { const i = N(c).server.ifs.eth0; return i.ip === '192.168.1.30' && i.bits === 24; } },
      { do: 'Give it a gateway again, then ping example.com from it.', hint: 'sudo ip route add default via 192.168.1.1; ping -c 1 example.com', ok: c => N(c).server.gw === '192.168.1.1' && good(c) } ] } ] },
  { name: 'Missions', lessons: [
    { id: 'help-desk', title: 'The website is down', about: 'No step-by-step help here. Staff say http://server won\'t open. It worked yesterday, before someone "made it more secure".', refs: ['layers', 'nc', 'ufw'], setup: brk(n => { n.n.server.fw = { on: true, allow: [22] }; n.n.server.svc.nginx.on = false; }), tasks: [
      { do: 'Make http://server open from the laptop again, with the firewall still on.', hint: 'ssh server sudo ufw allow 80; ssh server sudo systemctl start nginx; curl http://server', ok: c => at(c, 'laptop') && /Team server/.test(c.out) && N(c).server.fw?.on } ] },
    { id: 'office', title: 'Fix the whole office', about: 'After a power cut, three things are wrong on this network. Find and fix them all.', refs: ['layers', 'sysctl', 'ip-link'], setup: brk((n, r) => { n.n.printer.ifs.eth0.up = false; n.n.router.fwd = false; r('laptop').c.etc.c['resolv.conf'] = LinuxLab.Fi('nameserver 8.8\n'); }), tasks: [
      { do: 'The printer doesn\'t answer. Get it back. (Type console printer for its keyboard.)', hint: 'console printer; sudo ip link set eth0 up; console laptop', ok: c => N(c).printer.ifs.eth0.up },
      { do: 'No machine can reach 198.51.100.80 through the router. A router has to forward traffic.', hint: 'ssh router sudo sysctl -w net.ipv4.ip_forward=1', ok: c => N(c).router.fwd === true },
      { do: 'On the laptop, names don\'t work. Repair that and open http://example.com.', hint: 'echo "nameserver 192.168.1.1" | sudo tee /etc/resolv.conf; curl http://example.com', ok: c => at(c, 'laptop') && /Example site/.test(c.out) } ] } ] },
];
if (typeof module !== 'undefined') module.exports = { NET_LINES };
