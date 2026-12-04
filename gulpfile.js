const { src, dest, series, parallel, watch } = require('gulp');
const concat = require('gulp-concat');
const cssnano = require('gulp-cssnano');
const sass = require('gulp-sass')(require('sass'));
const uglify = require('gulp-uglify');
const rename = require('gulp-rename');

const paths = {
  scss: {
    src: 'src/scss/style.scss',
    dest: 'dist/css/'
  },
  css: {
    src: 'src/css/**/*.css',
    dest: 'dist/css/'
  },
  js: {
    src: 'src/js/**/*.js',
    dest: 'dist/js/'
  },
  images: {
    src: 'src/images/**/*',
    dest: 'dist/images/'
  },
  clean: ['dist/**/*', '!dist']
};

function styles() {
  return src(paths.scss.src)
    .pipe(sass().on('error', sass.logError))
    .pipe(concat('style.css'))
    .pipe(dest(paths.scss.dest))
    .pipe(cssnano())
    .pipe(rename({ suffix: '.min' }))
    .pipe(dest(paths.scss.dest));
}

function concatCss() {
  return src(paths.css.src)
    .pipe(concat('bundle.css'))
    .pipe(cssnano())
    .pipe(rename({ suffix: '.min' }))
    .pipe(dest(paths.css.dest));
}

function scripts() {
  return src(paths.js.src)
    .pipe(concat('app.js'))
    .pipe(dest(paths.js.dest))
    .pipe(uglify())
    .pipe(rename({ suffix: '.min' }))
    .pipe(dest(paths.js.dest));
}

async function images() {
  const { default: imagemin } = await import('gulp-imagemin');
  return src(paths.images.src, { encoding: false })
    .pipe(imagemin())
    .pipe(dest(paths.images.dest));
}

async function clean() {
  const { deleteAsync } = await import('del');
  return deleteAsync(paths.clean);
}

function watchFiles() {
  watch(paths.scss.src, styles);
  watch(paths.css.src, concatCss);
  watch(paths.js.src, scripts);
  watch(paths.images.src, images);
}

exports.styles = styles;
exports.concatCss = concatCss;
exports.scripts = scripts;
exports.images = images;
exports.clean = clean;
exports.watch = watchFiles;

exports.build = series(clean, parallel(styles, concatCss, scripts, images));
exports.default = series(
  clean,
  parallel(styles, concatCss, scripts, images),
  watchFiles
);