<?php
$pages = json_decode(file_get_contents('/opt/splitspro/pages.json'), true, 512, JSON_THROW_ON_ERROR);
wp_set_current_user(1);
$ids = [];
foreach ($pages as $page) {
    $route = trim($page['route'], '/');
    $parts = $route === '' ? ['home'] : explode('/', $route);
    $parent = 0;
    $prefix = '';
    foreach ($parts as $i => $part) {
        $prefix .= '/' . $part;
        if (isset($ids[$prefix])) { $parent = $ids[$prefix]; continue; }
        $last = $i === count($parts)-1;
        $id = wp_insert_post(wp_slash([
            'post_type'=>'page','post_status'=>'publish','post_name'=>$part,
            'post_title'=>$last ? $page['title'] : ucwords(str_replace('-', ' ', $part)),
            'post_parent'=>$parent,'post_content'=>$last ? $page['body'] : ''
        ]), true);
        if (is_wp_error($id)) throw new RuntimeException($id->get_error_message());
        $ids[$prefix] = $id; $parent = $id;
    }
    if ($route === '') { update_option('show_on_front','page'); update_option('page_on_front',$parent); }
    wp_update_post(wp_slash(['ID'=>$parent,'post_title'=>$page['title'],'post_content'=>$page['body']]));
    update_post_meta($parent, '_sp_imported_head', wp_slash($page['head']));
    update_post_meta($parent, '_sp_original_route', $page['route']);
}
echo 'Imported '.count($pages).' WordPress pages.'.PHP_EOL;
