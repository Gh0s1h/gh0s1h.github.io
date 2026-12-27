# SysAdmins

*lab link:https://www.hacksmarter.org/courses/050ba47e-b38f-4638-8dad-1cc54b987a5d/take*

### Ports enumeration

rustscan:
```bash
rustscan -a 10.1.97.144 -g -- -Pn 
10.1.97.144 -> [21,22,80]
```

nmap TCP:
```bash
sudo nmap -sTCV -Pn -open -T4 10.1.97.144 -p 21,22,80        
[sudo] password for kali: 
Starting Nmap 7.99 ( https://nmap.org ) at 2026-08-30 15:44 -0400
Nmap scan report for 10.1.97.144
Host is up (0.028s latency).

PORT   STATE SERVICE VERSION
21/tcp open  ftp     vsftpd 3.0.5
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
|      At session startup, client count was 3
|      vsFTPd 3.0.5 - secure, fast, stable
|_End of status
| ftp-anon: Anonymous FTP login allowed (FTP code 230)
|_-rw-r--r--    1 0        0             742 Jul 13 12:39 data_breach_notification.txt
22/tcp open  ssh     OpenSSH 9.6p1 Ubuntu 3ubuntu13.16 (Ubuntu Linux; protocol 2.0)
| ssh-hostkey: 
|   256 e7:26:9a:a9:16:cb:fc:82:4b:dd:f9:85:60:86:70:8d (ECDSA)
|_  256 c8:ae:e8:56:7b:51:c5:49:8b:42:c0:dd:df:02:56:eb (ED25519)
80/tcp open  http    nginx 1.24.0 (Ubuntu)
|_http-server-header: nginx/1.24.0 (Ubuntu)
|_http-title: Sysadmins - System Administration Services
Service Info: OSs: Unix, Linux; CPE: cpe:/o:linux:linux_kernel
```

nmap UDP:
```bash
sudo nmap -sU --top-port=60 --reason -open -T4 10.1.97.144 
161/udp   open          snmp            udp-response ttl 62
```

### anonymous on FTP

We saw with "nmap" that "annonymous" connection is possible on FTP Port. so lets get that file.
![[Pasted image 20260830155556.png]]

We can deduct from it that a breach happened caused by web application vulnerability, a public "pastbin.com" page containing breached accounts and that the sysadmin lead name is "Peter".
![[Pasted image 20260830162210.png]]
### Web enumeration

Using "feroxbuster" to enumerate paths:
```bash
 feroxbuster --url http://10.1.97.144 -w ~/tools/wordlist/big2_ah9bf3.txt -C 404 
```

I only found team menber names. I created a list with them.
![[Pasted image 20260830160334.png]]

### SNMP service

In order to enumerate the version of the SNMP server, we can user "nmap" with "-sV" option.
```bash
sudo nmap -sU -p 161 -sV --reason --max-retries 3 --host-timeout 2m 10.1.97.144
```
![[Pasted image 20260830164225.png]]

unfortunatly, we need valid credatials in "SNMP Walk" v3.

Never hurt to try. "snmpwalk" with "v1" or "v2c" is getting timed out.
![[Pasted image 20260830164520.png]]

### Password spraying

We now have a username file created from team members names that we saw it the web page and a passwords list created from "pastbin.com" leaked information.

I used "hydra" on SSH and FTP but no hit.
![[Pasted image 20260830165110.png]]
![[Pasted image 20260830165143.png]]

The third option is to spray the SNMPv3 service.
```bash
SNMPv3-Spray/snmpv3-spray.sh -U users.txt -P leak.txt -t 10.1.97.144
```
![[Pasted image 20260830165303.png]]

And it did find a valid password
![[Pasted image 20260830165350.png]]

Now we can us "snmpwalk" as suggested by the command. I we find "helena" password in a "sshpass" command line.
![[Pasted image 20260830165802.png]]


### Local PrivEsc.
After connection to SSH using "helena" credentials, we can find out that its the only user on this machine. 
![[Pasted image 20260830170027.png]]

through manual enumeration, we detect the version of "sudo" which is vulnerable (CVE-2025-32463).
![[Pasted image 20260830171905.png]]

With "searchsploit", we can find an exploit to elevate our privileges locally (EDB-ID: 52352). ![[Pasted image 20260830172323.png]]

So I copied the bash script to the target machine, executed it and WE ARE ROOT!
![[Pasted image 20260830171935.png]]

---

Happy Hunting!


---
references:
https://github.com/tmm35/SNMPv3-Spray
https://www.exploit-db.com/exploits/52352