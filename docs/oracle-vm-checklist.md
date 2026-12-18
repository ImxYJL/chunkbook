# Oracle Cloud 무료 VM 체크리스트

SSH 키는 이미 만들어 둠: `~/.ssh/oci_chunkbook` (개인키), `~/.ssh/oci_chunkbook.pub` (공개키).
지금은 암호 없이 만들어져 있으니, 원하면 `ssh-keygen -p -f ~/.ssh/oci_chunkbook` 로 암호를 걸 수 있어요.

## 1. 가입
- [ ] 자주 확인하는 지메일로 가입 (회수/결제/보안 알림이 메일로 옴)
- [ ] 홈 리전 선택: **South Korea Central (Seoul)** 또는 **North (Chuncheon)** — 나중에 못 바꿈
- [ ] 카드 등록은 본인 확인용 (Always Free 리소스만 쓰면 과금 없음)
- [ ] 가입 후 바로 MFA(2단계 인증) 켜기

## 2. VM 만들기 (Compute > Instances > Create)
- [ ] Image: Ubuntu 24.04 (Canonical)
- [ ] Shape: **VM.Standard.A1.Flex (Ampere, ARM)** — Always Free 합계 4 OCPU / 24GB 안에서. 처음엔 2 OCPU / 12GB면 충분
  - A1 자리가 없다고 나오면 다른 AD(가용 도메인)로 바꾸거나 시간을 두고 재시도. 급하면 VM.Standard.E2.1.Micro(1GB, x86)로 임시 시작
- [ ] 네트워크: 새 VCN + public subnet, **Public IPv4 할당** 체크
- [ ] SSH 키: "Paste public keys" 에 `cat ~/.ssh/oci_chunkbook.pub` 결과 붙여넣기
- [ ] Boot volume: 기본 50GB (무료 합계 200GB)

## 3. 접속 확인
```bash
ssh -i ~/.ssh/oci_chunkbook ubuntu@<공인 IP>
```
- [ ] `~/.ssh/config` 에 Host 별칭 추가해 두면 편함
  ```
  Host chunkbook
    HostName <공인 IP>
    User ubuntu
    IdentityFile ~/.ssh/oci_chunkbook
  ```

## 4. 방화벽 (두 군데 다 열어야 함)
- [ ] OCI 콘솔: VCN > Security List 에 80, 443 Ingress 추가 (22는 기본 열림)
- [ ] VM 안: Ubuntu 이미지는 iptables 규칙이 있어서 따로 열어야 함
  ```bash
  sudo iptables -I INPUT 6 -p tcp --dport 80 -j ACCEPT
  sudo iptables -I INPUT 6 -p tcp --dport 443 -j ACCEPT
  sudo netfilter-persistent save
  ```
- [ ] DB 포트 5432는 외부에 열지 않기

## 5. 서버 기본 세팅
- [ ] `sudo apt update && sudo apt upgrade -y`
- [ ] Docker 설치 (공식 문서의 apt 저장소 방식)
- [ ] 스왑 2~4GB 추가 (Gradle 빌드/Spring 기동 시 메모리 여유)
- [ ] 타임존: `sudo timedatectl set-timezone Asia/Seoul`

## 6. 주의
- Always Free VM은 CPU/메모리/네트워크 사용률이 7일 내내 아주 낮으면 "유휴"로 보고 회수될 수 있음 → 실제로 서비스를 띄워 두기
- 콘솔 상단 리전이 홈 리전인지 항상 확인 (다른 리전 리소스는 무료가 아닐 수 있음)
