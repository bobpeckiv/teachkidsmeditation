"""Write the audience menu into pages.  python3 automation/menu/build.py index.html es/index.html
Replaces only the <ul> inside each page's <nav>, keeps that page's own EN/ES link,
and adds /menu.css and /menu.js once. Safe to run again after editing MENU."""
import re, sys, html
G = 'https://teachkidsmeditation.gumroad.com/l/'
MINT, SKY, LILAC, PEACH = 'var(--mint)', 'var(--sky)', 'var(--lilac)', 'var(--peach)'
# (label, [(colour, heading, line under it, [(text, note, address)])])  or  (label, address)
MENU = {
 'en': [
  ('Teachers', [
   (MINT, 'K to 2', 'Pictures, movement and play', [
     ('Feelings check-in slides', '', '/feelings-check-in-slides/'),
     ('Breathing dice game', '', '/roll-a-calm-moment/'),
     ('Calm game for the big screen', '', '/calm-island/'),
     ('The full K to 2 set', '$15', G+'k-2-calm-classroom-set')]),
   (SKY, 'Grades 3 to 5', 'Short skills they can learn', [
     ('Meditations to read aloud', '', '/meditation-scripts/'),
     ('5-4-3-2-1 page and cards', '', '/5-4-3-2-1-grounding-for-kids/'),
     ('An eight-week plan', '', '/free-curriculum/'),
     ('The full 3 to 5 set', '$15', G+'grades-3-5-mind-muscle-set')]),
   (LILAC, 'Grades 6 to 8', 'Plain and quiet, for older kids', [
     ('Calm before a test', '', '/calm-before-the-test/'),
     ('Quiet timers for the board', '', '/timers/'),
     ('Scripts for older kids', '$5', G+'quiet-minutes-older-kids'),
     ('The full 6 to 8 set', '$12', G+'grades-6-8-quiet-minutes-set')]),
   (PEACH, 'Any grade', 'Start here if you’re new', [
     ('How to teach meditation', '', '/how-to-teach-meditation/'),
     ('Set up a calm corner', '', '/calmcorner/'),
     ('What the research says', '', '/science/'),
     ('A course for teachers', '$49', '/educators/')])]),
  ('Counselors', [
   (MINT, 'For your door', 'Help kids find you', [
     ('Need to Talk? poster', '', '/counselors/'),
     ('Counseling Week pack', 'Feb 1 to 5', '/counselor-week/')]),
   (SKY, 'For small groups', 'Ready to lead', [
     ('Six-week group, grades 3 to 5', '$9', G+'mind-muscle-small-group'),
     ('Feelings check-in slides', '', '/feelings-check-in-slides/'),
     ('Breathing dice game', '', '/roll-a-calm-moment/')]),
   (LILAC, 'For one child', 'When they’re in your office', [
     ('Set up a calm corner', '', '/calmcorner/'),
     ('ADHD and autism', '', '/adhd-autism/'),
     ('5-4-3-2-1 for big worry', '', '/5-4-3-2-1-grounding-for-kids/')])]),
  ('Parents', [
   (PEACH, 'Right now', 'In the middle of a hard moment', [
     ('What do I say?', '', '/right-now/'),
     ('Breathe together in the app', '', '/app/')]),
   (LILAC, 'At bedtime', 'For kids who can’t settle', [
     ('Body scan to read aloud', '', '/body-scan-for-kids/'),
     ('Meditations to read aloud', '', '/meditation-scripts/')]),
   (MINT, 'Every day at home', 'Small habits that help', [
     ('Easy breathing exercises', '', '/breathing-exercises-for-kids/'),
     ('ADHD and autism', '', '/adhd-autism/'),
     ('A course for parents', 'from $19', '/parents/')])]),
  ('Schools', '/schools/'),
  ('Free', '/free/'),
  ('Shop', '/shop/')],
 'es': [
  ('Docentes', [
   (MINT, 'Kínder a 2.º', 'Dibujos, movimiento y juego', [
     ('Diapositivas: ¿cómo te sientes?', '', '/es/diapositivas/'),
     ('Primera semana con calma', '', '/es/primera-semana/')]),
   (SKY, '3.º a 5.º grado', 'Prácticas cortas para aprender', [
     ('5-4-3-2-1 para imprimir', '', '/es/5-4-3-2-1-para-ninos/'),
     ('24 tarjetas de calma', '$4', G+'tarjetas-rincon-de-la-calma')]),
   (LILAC, '6.º a 8.º grado', 'Sencillo, para los más grandes', [
     ('Póster: Inhala. Exhala.', '$3', G+'inhala-exhala'),
     ('Póster: Una cosa a la vez', '$3', G+'una-cosa-a-la-vez')]),
   (PEACH, 'Todos los grados', 'Empieza por aquí', [
     ('Arma un rincón de la calma', '', '/es/calmcorner/'),
     ('Lo que dice la ciencia', '', '/es/ciencia/'),
     ('Curso para docentes', '$49, en inglés', '/educators/')])]),
  ('Consejeros', [
   (MINT, 'Para tu puerta', 'Que los niños te encuentren', [
     ('Póster Need to Talk?', 'en inglés', '/counselors/'),
     ('Semana de la consejería', 'en inglés', '/counselor-week/')]),
   (SKY, 'Para grupos pequeños', 'Listo para usar', [
     ('Diapositivas: ¿cómo te sientes?', '', '/es/diapositivas/'),
     ('¿Qué tan grande es la emoción?', '$3', G+'termometro-de-emociones')]),
   (LILAC, 'Para un solo niño', 'Cuando está en tu oficina', [
     ('Arma un rincón de la calma', '', '/es/calmcorner/'),
     ('TDAH y autismo', '', '/es/tdah-autismo/'),
     ('5-4-3-2-1 para la preocupación', '', '/es/5-4-3-2-1-para-ninos/')])]),
  ('Familias', [
   (PEACH, 'Ahora mismo', 'En medio de un momento difícil', [
     ('¿Qué le digo?', '', '/es/ahora-mismo/'),
     ('Respiren juntos en la app', '', '/app/es/')]),
   (LILAC, 'A la hora de dormir', 'Cuando no logra calmarse', [
     ('Recorrido del cuerpo para dormir', '$4', G+'recorrido-del-cuerpo-para-dormir')]),
   (MINT, 'Cada día en casa', 'Pequeños hábitos que ayudan', [
     ('Folleto gratis Respira Cinco', '', '/es/#gift'),
     ('TDAH y autismo', '', '/es/tdah-autismo/'),
     ('Curso para familias', 'desde $19, en inglés', '/parents/')])]),
  ('Escuelas', '/schools/'),
  ('Gratis', '/free/#spanish'),
  ('Tienda', '/es/tienda/')]}

def items(lang):
    e, out = html.escape, []
    for n, (label, body) in enumerate(MENU[lang]):
        if isinstance(body, str):
            out.append(f'      <li><a href="{body}">{e(label)}</a></li>'); continue
        cols = ''.join(
            f'\n          <div class="col" style="--c:{c}"><b>{e(h)}</b><small>{e(s)}</small>' +
            ''.join(f'<a href="{u}">{e(t)}' + (f' <i>· {e(x)}</i>' if x else '') + '</a>' for t, x, u in links) +
            '</div>' for c, h, s, links in body)
        out.append(f'      <li><button class="mbtn" type="button" aria-expanded="false" aria-controls="m{n}">{e(label)}</button>\n'
                   f'        <div class="panel" id="m{n}"><div class="cols" style="--n:{len(body)}">{cols}\n        </div></div></li>')
    return '\n'.join(out)

def write(path):
    s = open(path, encoding='utf-8').read()
    lang = 'es' if re.search(r'<html[^>]*lang="es"', s) else 'en'
    nav = re.search(r'<nav\b.*?</nav>', s, re.S)
    ul = nav and re.search(r'<ul\b.*</ul>', nav[0], re.S)
    if not ul: sys.exit(f'{path}: no menu list found')
    tg = re.search(r'<li>\s*<a class="langtg".*?</li>', ul[0], re.S)
    new = f'<ul class="aud">\n{items(lang)}\n' + (f'      {tg[0]}\n' if tg else '') + '    </ul>'
    s = s[:nav.start()] + nav[0].replace(ul[0], new) + s[nav.end():]
    if '/menu.css' not in s: s = s.replace('</head>', '<link rel="stylesheet" href="/menu.css">\n</head>', 1)
    if '/menu.js' not in s: s = s.replace('</nav>', '</nav>\n<script src="/menu.js"></script>', 1)
    open(path, 'w', encoding='utf-8').write(s)

if __name__ == '__main__':
    for p in sys.argv[1:]: write(p)
