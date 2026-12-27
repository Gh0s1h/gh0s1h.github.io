# Ascension


lab link : https://www.hacksmarter.org/courses/191a82d2-26de-437d-8a5a-0f9192481fbc

### Port enumeration

rustscan:
```bash
rustscan -a 10.1.91.114 -g -- -Pn                 
10.1.91.114 -> [21,22,80,111,2049,42103,50451,52219,57431,59999]
```

nmap:
```bash
sudo nmap -sTCV -Pn -open -T4 10.1.91.114 -p 21,22,80,111,2049,42103,50451,52219,57431,59999
[sudo] password for kali: 
Starting Nmap 7.99 ( https://nmap.org ) at 2026-08-14 21:32 -0400
Nmap scan report for 10.1.91.114
Host is up (0.026s latency).

PORT      STATE SERVICE  VERSION
21/tcp    open  ftp      vsftpd 3.0.5
| ftp-anon: Anonymous FTP login allowed (FTP code 230)
|_-rw-r--r--    1 0        0             202 Sep 21  2025 pwlist.txt
| ftp-syst: 
|   STAT: 
| FTP server status:
|      Connected to 10.0.0.247
|      Logged in as ftp
|      TYPE: ASCII
|      No session bandwidth limit
|      Session timeout in seconds is 300
|      Control connection is plain text
|      Data connections will be plain text
|      At session startup, client count was 4
|      vsFTPd 3.0.5 - secure, fast, stable
|_End of status
22/tcp    open  ssh      OpenSSH 9.6p1 Ubuntu 3ubuntu13.14 (Ubuntu Linux; protocol 2.0)
| ssh-hostkey: 
|   256 f6:86:83:d9:8c:5c:30:a7:a9:27:cd:46:57:bd:67:38 (ECDSA)
|_  256 1d:d4:6a:bc:13:01:45:51:cc:b2:d5:51:1d:1e:69:88 (ED25519)
80/tcp    open  http     Apache httpd 2.4.58 ((Ubuntu))
|_http-server-header: Apache/2.4.58 (Ubuntu)
|_http-title: Apache2 Ubuntu Default Page: It works
111/tcp   open  rpcbind  2-4 (RPC #100000)
| rpcinfo: 
|   program version    port/proto  service
|   100000  2,3,4        111/tcp   rpcbind
|   100000  2,3,4        111/udp   rpcbind
|   100000  3,4          111/tcp6  rpcbind
|   100000  3,4          111/udp6  rpcbind
|   100003  3,4         2049/tcp   nfs
|   100003  3,4         2049/tcp6  nfs
|   100005  1,2,3      45359/udp   mountd
|   100005  1,2,3      45544/udp6  mountd
|   100005  1,2,3      58541/tcp6  mountd
|   100005  1,2,3      59999/tcp   mountd
|   100021  1,3,4      34972/udp   nlockmgr
|   100021  1,3,4      35140/udp6  nlockmgr
|   100021  1,3,4      39515/tcp6  nlockmgr
|   100021  1,3,4      42103/tcp   nlockmgr
|   100024  1          39421/tcp6  status
|   100024  1          46332/udp6  status
|   100024  1          52219/tcp   status
|   100024  1          56941/udp   status
|   100227  3           2049/tcp   nfs_acl
|_  100227  3           2049/tcp6  nfs_acl
2049/tcp  open  nfs_acl  3 (RPC #100227)
42103/tcp open  nlockmgr 1-4 (RPC #100021)
50451/tcp open  mountd   1-3 (RPC #100005)
52219/tcp open  status   1 (RPC #100024)
57431/tcp open  mountd   1-3 (RPC #100005)
59999/tcp open  mountd   1-3 (RPC #100005)
Service Info: OSs: Unix, Linux; CPE: cpe:/o:linux:linux_kernel

Service detection performed. Please report any incorrect results at https:/map.org/submit/ .
Nmap done: 1 IP address (1 host up) scanned in 8.66 seconds
```

### FTP

Anonymous connection on FTP port is allowed.We can find a file containing a list of passwords.

```bash
ftp anonymous@10.1.91.114 
```
![[Pasted image 20260814223129.png]]

### HTTP

Enumration HTTP word with "feroxbuter" where we notice paths for a "WordPress CMS" but page is blank and "wpscan" couldn't detect a running "wordpress".

![[Pasted image 20260814223712.png]]

![[Pasted image 20260814223548.png]]

### RPCBind

since we saw NSE result on port 111, we can try to enumerate public NFS and mount with "showmount".
![[Pasted image 20260814223922.png]]

And we got one.

So first we need to create a mounting directory:
```bash
 sudo mkdir /mnt/Ascension 
```

 And then we can mount it to our machine:
 ```bash
 sudo mount -t nfs  10.1.91.114:/srv/nfs/user1 /mnt/Ascension -o nolock
 ```

We can find a couple of private and public SSH key.

change ownership and rights of private key.

```bash 
sudo chmod 600 Ascension/id_rsa 
chown kali:kali Ascension/id_rsa
```

and we could see the username in the public one.
![[Pasted image 20260814224455.png]]

the key is protected with a password.

![[Pasted image 20260814224618.png]]

So we need to crack it. but first we extract the hash to this key using `ssh2john` and then we attempt to crack it with `john`

![[Pasted image 20260814224833.png]]

![[Pasted image 20260817124714.png]]

### Enumeration

During manuel enumration we can only conclude other users on this machine.
![[Pasted image 20260817130302.png]]

Afterward, I used "linpeas" and found "copy fail" vulnerability.
![[Pasted image 20260819132540.png]]

![[Pasted image 20260819125119.png]]

### Privilege Escalation:

After downloading the exploit of "copy fail" and executing or the target, we got root access.
![[Pasted image 20260819125759.png]]

### Flags

Flag all found beside the 4th one.
```bash
find / -type f -name "*flag*" 2>/dev/null
```

![[Pasted image 20260819130055.png]]

We detected with munual enumeration on the machine and with "linpeas" a MySQL service

We can connect to it locally with root session and access all databases where we can find the 4th flag.
![[Pasted image 20260819132305.png]]

![[Pasted image 20260819132240.png]]

![[Pasted image 20260819132342.png]]

![[Pasted image 20260819132437.png]]

---
Note : While this may not be the intended path to root, my approach reflects how real-world threat actors operate by adapting dynamically rather than following a rigid playbook. However, I recognize that exploiting 'copy fail' or carries significant risks in live environments.

---
References:
https://hacktricks.wiki/en/network-services-pentesting/pentesting-rpcbind.html
https://github.com/peass-ng/PEASS-ng/tree/master/linPEAS
https://hacktricks.wiki/en/network-services-pentesting/pentesting-mysql.html
https://github.com/theori-io/copy-fail-CVE-2026-31431