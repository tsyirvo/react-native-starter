Pod::Spec.new do |s|
  s.name           = 'TestLab'
  s.version        = '0.1.0'
  s.summary        = 'Detects store test devices'
  s.description    = 'Detects store test devices'
  s.author         = ''
  s.homepage       = 'https://docs.expo.dev/modules/'
  s.platforms      = {
    :ios => '16.4'
  }
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.source_files = "**/*.{h,m,swift}"
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES'
  }
end
