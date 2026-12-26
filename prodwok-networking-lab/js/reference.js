const NET_REF = String.raw`
# Core ideas
@ip-address=IP address | the number that identifies a machine on a network | 192.168.1.10
10.x.x.x :: private, for use inside a network
192.168.x.x :: private, common at home and in small offices
172.16.x.x to 172.31.x.x :: private
127.0.0.1 :: this machine itself, also called localhost
$ ip addr show eth0 :: Find your own
$ hostname -I :: Just the address
! Private addresses can't be reached from the internet. The router swaps them for its public one, which is called NAT.
@subnet=Subnet and CIDR | which addresses count as the same network | 192.168.1.0/24
/24 :: 254 machines, mask 255.255.255.0
/25 :: 126 machines
/26 :: 62 machines
/16 :: 65,534 machines
/30 :: 2 machines, used between routers
$ ipcalc 192.168.1.10/24 :: First, last and broadcast addresses
$ ipcalc 10.0.5.130/26 :: Which small network is this in?
! The number after the slash says how many bits are the network part. Bigger number, smaller network.
@gateway=Gateway | the router that passes traffic to other networks | default via 192.168.1.1
$ ip route :: The line that starts with default is the gateway
$ ping -c 2 192.168.1.1 :: Can I reach it?
! It must be on the same subnet as your machine.
@mac=MAC address and ARP | the hardware address used inside one local network | 02:00:00:00:01:10
$ ping -c 1 printer; ip neigh :: Which hardware address belongs to which IP?
! ARP is how a machine asks "who has this IP address?" on the local network.
@dns=DNS | turns names into IP addresses | name server
A :: name to IPv4 address
AAAA :: name to IPv6 address
MX :: where to deliver mail
CNAME :: another name for a name
TXT :: free text, used to prove who owns a domain
$ dig +short example.com :: Name to address
$ cat /etc/resolv.conf :: Which DNS server does this machine use?
! If ping works by address but not by name, DNS is the problem.
@port=Port | a number that picks one service on a machine | 0 to 65535
22 :: SSH
25, 587 :: sending mail
53 :: DNS
80 :: web, HTTP
443 :: secure web, HTTPS
3306, 5432 :: MySQL, PostgreSQL
$ nc -zv server 80 :: Is this port open?
$ ss -tln :: What is listening here?
@tcp-udp=TCP and UDP | the two main ways to carry data | TCP or UDP
TCP :: checks that everything arrives, in order. Web, mail, SSH
UDP :: sends without checking. Video calls, games, DNS
$ nc -zv server 22 :: Opens and closes a TCP connection
@dhcp=DHCP | gives machines an address automatically | dhclient
$ sudo dhclient eth0 :: Ask for address, gateway and DNS in one go
! The router usually does this job at home.
@layers=Layers | a way to find faults from the bottom up | cable, address, route, name, service
$ ip link :: 1. Is the card on?
$ ip addr :: 2. Do I have an address?
$ ping -c 1 router :: 3. Can I reach the gateway?
$ ping -c 1 198.51.100.80 :: 4. Can I reach the internet by number?
$ dig +short example.com :: 5. Do names work?
$ curl http://example.com :: 6. Does the service answer?
! Test in this order and stop at the first failure. That is where the fault is.

# Settings
@ip-addr=ip addr | show or change IP addresses | ip addr [show | add | del] [address/size dev card]
$ ip addr :: All cards and addresses
$ ip -br addr :: One line for each card
$ sudo ip addr del 192.168.1.10/24 dev eth0; sudo ip addr add 192.168.1.50/24 dev eth0 :: Change the address
! Changes made with ip last until the next restart. Save them in your system's network settings to keep them.
@ip-link=ip link | show network cards, and turn them on or off | ip link [show | set card up|down]
$ ip link :: Look for state UP
$ sudo ip link set eth0 up :: Turn the card on
@ip-route=ip route | show or change where traffic goes | ip route [show | add | del | get]
$ ip route :: The routing table
$ ip route get 198.51.100.80 :: Which way would a packet go?
$ sudo ip route replace default via 192.168.1.1 :: Set the gateway
@ip-neigh=ip neigh | list hardware addresses of nearby machines | ip neigh
$ ping -c 1 server; ip neigh :: FAILED means no answer
@ifconfig | older way to show addresses, still used on Mac | ifconfig
$ ifconfig :: ip addr is the modern choice on Linux
@hostname | show this machine's name | hostname [-I]
$ hostname :: The name in your prompt
@hosts=/etc/hosts | a local list of names, read before DNS | address name
$ cat /etc/hosts :: Names that work without DNS
$ echo "192.168.1.30 files" | sudo tee -a /etc/hosts; ping -c 1 files :: Add your own name
@resolv=/etc/resolv.conf | the DNS servers this machine asks | nameserver address
$ echo "nameserver 198.51.100.53" | sudo tee /etc/resolv.conf; dig +short example.com :: Use another DNS server
@sysctl=net.ipv4.ip_forward | lets a machine pass traffic on, as a router does | sysctl net.ipv4.ip_forward
$ ssh router sysctl net.ipv4.ip_forward :: 1 means it forwards
@nmcli | control NetworkManager on desktop Linux | nmcli object command
$ nmcli device status :: Cards and connections
$ nmcli device wifi list :: Nearby Wi-Fi

# Testing
@ping | check whether a machine answers | ping [-c count] host
-c N :: stop after N tries
$ ping -c 3 router :: On the same network
$ ping -c 3 example.com :: Across the internet
! No answer doesn't always mean it's down. Some machines ignore ping on purpose.
@traceroute | show each router on the way to a machine | traceroute host
$ traceroute example.com :: Stars mean a router didn't answer
@mtr | traceroute and ping combined, updating live | mtr host
$ mtr example.com :: Good for finding a hop that loses packets
@dig | ask DNS questions | dig [@server] [+short] name [type]
+short :: only the answer
dig @SERVER :: ask this server
-x ADDRESS :: from address back to name
$ dig example.com :: The full answer
$ dig +short example.com MX :: Mail servers
$ dig @198.51.100.53 +short api.example.com :: Ask one server directly
@nslookup | simple DNS lookup, also on Windows | nslookup name [server]
$ nslookup example.com :: Name to address
@host | shortest DNS lookup | host name
$ host api.example.com :: One line
@curl | fetch a web address | curl [options] url
-I :: headers only
-v :: show the connection details
$ curl http://server :: The team server's page
$ curl -I https://example.com :: Is the site up?
@nc | test whether a port is open | nc -zv host port
-z :: only test
-v :: say what happened
$ nc -zv server 22 :: succeeded, refused or timed out
$ nc -zv server 20-100 :: Try a range
! Refused means the machine answered but nothing listens there. Timed out usually means a firewall.
@ipcalc | work out subnet details | ipcalc address/size
$ ipcalc 172.16.40.7/20 :: Handy before planning a network
@nmap | list open ports and machines on a network | nmap [options] target
-sn RANGE :: only find machines
-p PORTS :: these ports only
$ nmap -sn 192.168.1.0/24 :: Who is on my network?
! Only scan networks that you own or have permission to test.
@tcpdump | show the packets passing through a card | tcpdump [options] [filter]
-i CARD :: which card
-n :: numbers, not names
$ sudo tcpdump -ni eth0 port 53 :: Watch DNS questions
@whois | show who registered a domain or address | whois name
$ whois example.com :: Owner, registrar and dates

# Services and security
@console | move to another machine's keyboard, in this lab only | console machine
$ console server; ip addr; console laptop :: Works even when the network is broken
@ss | list open ports and connections | ss [options]
-t, -u :: TCP, UDP
-l :: listening only
-n :: numbers, not names
-p :: show the program
$ ss -tlnp :: What is this machine offering?
@netstat | older way to list ports, also on Windows | netstat -tulpn
$ netstat -tulpn :: ss is the modern choice
@systemctl | start, stop and check services | systemctl status | start | stop service
$ systemctl :: List the services on this machine
$ ssh server systemctl status nginx :: Check a service on another machine
@ufw | a simple firewall | ufw enable | allow | deny | status
allow PORT :: let traffic in
status :: show the rules
$ sudo ufw allow 22; sudo ufw enable; sudo ufw status :: Allow SSH first, then switch on
! Turning on a firewall without allowing SSH locks you out of a remote machine.
@iptables | detailed firewall rules, underneath ufw | iptables [options]
$ sudo iptables -L -n :: List the rules
@ssh | log in to another machine securely | ssh [user@]host [command]
$ ssh server hostname :: Run one command there
$ ssh server :: Open a session. Type exit to leave
@scp | copy files over SSH | scp source user@host:path
$ scp notes.txt ana@server:/home/ana/ :: Upload a file
@openssl=openssl s_client | check a site's certificate | openssl s_client -connect host:443
$ openssl s_client -connect example.com:443 :: Expiry date and issuer
`;
if (typeof module !== 'undefined') module.exports = { NET_REF };
