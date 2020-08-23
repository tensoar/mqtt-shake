const exec = require('child_process').exec;
const gulp = require('gulp');
const babel = require('gulp-babel');
const css = require('gulp-clean-css');
// 1. Copy the index.html as is
gulp.task('html', () => {
    return gulp.src('src/html/*.html').pipe(gulp.dest('build/html/'));
});
// 2. Compile CSS file and move them to the app folder
gulp.task('css', () => { // 2.
    return gulp.src('src/css/*.css') .pipe(css()).pipe(gulp.dest('build/css/'));
});
// 3. Compile JS files and move them to the app folder
gulp.task('index', () => { // 3.
    return gulp.src('src/index.js').pipe(babel()).pipe(gulp.dest('build/'));
});

gulp.task('js', () => {
    return gulp.src('src/js/*.js').pipe(babel()).pipe(gulp.dest('build/js/'))
})

gulp.task('lib', () => {
    return gulp.src('src/lib/*.js').pipe(babel()).pipe(gulp.dest('build/lib/'))
})

// 4. Start the electron process.
gulp.task('start', gulp.series('html', 'css', 'index', 'js', 'lib', () => { // 4.
    return exec(
        __dirname+'/node_modules/.bin/electron .'
    ).on('close', () => process.exit());
}));