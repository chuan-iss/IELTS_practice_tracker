from scapy.all import *

target_ip = "192.168.1.100"
ports = [22, 80, 443]

for port in ports:
    packet = IP(dst=target_ip)/TCP(dport=port, flags="S")
    response = sr1(packet, timeout=1, verbose=0)

    if response and response.haslayer(TCP) and response.getlayer(TCP).flags == 0x12:
        print(f"Port {port} is open (SYN-ACK received)")
        #发送RST关闭连接
        send(IP(dst=target_ip)/TCP(dport=port, flags="R"), verbose=0) 
    else:
        print(f"Port{port} is colsed or filtered")