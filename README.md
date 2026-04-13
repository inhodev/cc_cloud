# ☁️ CC Cloud

**Claude Code**를 클라우드 환경에서 실행하기 위한 레포지토리입니다.

## 개요

로컬 환경 없이 원격 서버 또는 클라우드 인스턴스에서 Claude Code를 설치하고 운영하기 위한 설정 및 스크립트 모음입니다.

## 주요 기능

- 클라우드 서버(EC2, GCP, Azure VM 등)에서 Claude Code 환경 구성
- 원격 접속 및 세션 관리
- 환경 변수 및 API 키 관리
- 자동화 스크립트 및 훅 설정

## 시작하기

### 사전 요구사항

- Node.js 18 이상
- Claude Code CLI (`npm install -g @anthropic-ai/claude-code`)
- Anthropic API 키

### 설치

```bash
git clone git@github.com:inhodev/cc_cloud.git
cd cc_cloud
```

### 환경 변수 설정

```bash
export ANTHROPIC_API_KEY=your_api_key_here
```

## 디렉토리 구조

```
cc_cloud/
├── README.md
├── scripts/        # 자동화 스크립트
├── config/         # 설정 파일
└── hooks/          # Claude Code 훅
```

## 라이선스

MIT
