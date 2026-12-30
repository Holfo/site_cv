import { execFileSync } from 'node:child_process';

const message = process.argv.slice(2).join(' ').trim() || 'Mise à jour du CV';
const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function run(command, args, useShell = false) {
  console.log(`\n▶ ${command} ${args.join(' ')}`);
  execFileSync(command, args, { stdio: 'inherit', shell: useShell });
}

// 1. Vérifier, build et tester avant tout envoi
run(npmCmd, ['run', 'verify'], process.platform === 'win32');

// 2. Vérifier que Git est installé et que des changements existent
try {
  execFileSync('git', ['--version'], { stdio: 'ignore' });
} catch {
  console.error('\n❌ Git n’est pas installé ou absent du PATH.');
  console.error('   Installez-le avec : winget install --id Git.Git -e');
  console.error('   Puis fermez et rouvrez PowerShell.');
  process.exit(1);
}

const status = execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim();
if (!status) {
  console.log('\n✅ Aucun changement local à envoyer sur GitHub.');
  process.exit(0);
}

// 3. Commit et envoi vers GitHub (qui déclenchera la CI et le déploiement Pages)
run('git', ['add', '.']);
run('git', ['commit', '-m', message]);
run('git', ['push']);

console.log('\n🚀 Modifications envoyées sur GitHub !');
console.log('   Suivez la CI et le déploiement sur : https://github.com/Holfo/site_cv/actions');
