$(function () {
    var prefix = window.location.pathname.includes('/liquid/') ? '../' : '';
    $('#header').load(prefix + 'header.html', function() {
        if (prefix) {
            $('#header').find('img, a, source').each(function() {
                var src = $(this).attr('src');
                if (src && src.startsWith('/')) $(this).attr('src', prefix + src.substring(1));
                var srcset = $(this).attr('srcset');
                if (srcset && srcset.startsWith('/')) $(this).attr('srcset', prefix + srcset.substring(1));
                var href = $(this).attr('href');
                if (href && href.startsWith('/') && href !== '/') $(this).attr('href', prefix + href.substring(1));
                if (href === '/') $(this).attr('href', prefix + 'index.html');
            });
        } else {
            // Fix root paths for local opening
             $('#header').find('img, a, source').each(function() {
                var src = $(this).attr('src');
                if (src && src.startsWith('/')) $(this).attr('src', src.substring(1));
                var srcset = $(this).attr('srcset');
                if (srcset && srcset.startsWith('/')) $(this).attr('srcset', srcset.substring(1));
                var href = $(this).attr('href');
                if (href && href.startsWith('/') && href !== '/') $(this).attr('href', href.substring(1));
                if (href === '/') $(this).attr('href', 'index.html');
            });
        }
    });
    $('#footer').load(prefix + 'footer.html', function() {
        if (prefix) {
            $('#footer').find('img, a, source').each(function() {
                var src = $(this).attr('src');
                if (src && src.startsWith('/')) $(this).attr('src', prefix + src.substring(1));
                var srcset = $(this).attr('srcset');
                if (srcset && srcset.startsWith('/')) $(this).attr('srcset', prefix + srcset.substring(1));
                var href = $(this).attr('href');
                if (href && href.startsWith('/') && href !== '/') $(this).attr('href', prefix + href.substring(1));
                if (href === '/') $(this).attr('href', prefix + 'index.html');
            });
        } else {
             $('#footer').find('img, a, source').each(function() {
                var src = $(this).attr('src');
                if (src && src.startsWith('/')) $(this).attr('src', src.substring(1));
                var srcset = $(this).attr('srcset');
                if (srcset && srcset.startsWith('/')) $(this).attr('srcset', srcset.substring(1));
                var href = $(this).attr('href');
                if (href && href.startsWith('/') && href !== '/') $(this).attr('href', href.substring(1));
                if (href === '/') $(this).attr('href', 'index.html');
            });
        }
    });
})
