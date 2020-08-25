const exec = require('child_process').exec;
const { join } = require('path');
const { existsSync, rmdirSync, mkdirSync } = require('fs');
const shell = require('shelljs');
const gulp = require('gulp');
const babel = require('gulp-babel');
const css = require('gulp-clean-css');

const buildDir = join(__dirname, 'build');

let clear = async () => {
    if (existsSync(buildDir)) {
        shell.rm('-rf', buildDir);
    }
    mkdirSync(buildDir);
    return
}
let pipeHtml = async () => gulp.src('src/**/*.html').pipe(gulp.dest(buildDir));

let pipeCss = async () => gulp.src('src/**/*.css').pipe(css()).pipe(gulp.dest(buildDir));

let pipeJs = async () => gulp.src('src/**/*.js').pipe(babel()).pipe(gulp.dest(buildDir));

// let startDist = cb => exec(__dirname+'/node_modules/.bin/electron .').on('close', () => process.exit());

exports.build = gulp.series([clear, pipeCss, pipeHtml, pipeJs]);
// exports.start = gulp.series([clear, pipeCss, pipeHtml, pipeJs, startDist]);

// 4. Start the electron process.
// gulp.task('start', gulp.series('html', 'css', 'index', 'js', 'lib', () => { // 4.
//     return exec(
//         __dirname+'/node_modules/.bin/electron .'
//     ).on('close', () => process.exit());
// }));